// 引入node.js内置的crypto模块
const crypto = require("crypto");
// 引入uniPay公共模块
const uniPay = require("uni-pay");
// 引入uniConfigCenter公共模块
const configCenter = require("uni-config-center");
// 获取uni-pay配置
const config = configCenter({ pluginId: 'uni-pay' }).requireFile('config.js');
// 获取微信虚拟支付配置
const uniPayConifg = config["wxpay-virtual"]["mp"] || config["wxpay-virtual"]["mp-weixin"];

const dbName = {
	openData: "opendb-open-data" // 数据库表名 - 缓存表
}

const db = uniCloud.database();

const opendbOpenData = {
	get: async function(key) {
		let res = await db.collection(dbName.openData).doc(key).get();
		let cacheInfo = res.data && res.data.length > 0 ? res.data[0] : null;
		if (!cacheInfo) {
			// 缓存不存在
			return null;
		}
		if (cacheInfo.expired > 0 && Date.now() > cacheInfo.expired) {
			// 缓存过期了
			return null;
		}
		// 缓存存在且未过期
		let value;
		try {
			value = JSON.parse(cacheInfo.value);
		} catch (err) {
			value = cacheInfo.value;
		}
		return value;
	},
	set: async function(key, value, expired = 0) {
		if (expired > 0) {
			expired = Date.now() + expired * 1000;
		}
		let res = await db.collection(dbName.openData).doc(key).set({
			value: JSON.stringify(value),
			expired
		});
		return res.id ? res.id : null;
	},
	getAccessToken: async function(key = {}) {
		let { appId, platform } = key;
		let cacheKey = `uni-id:${platform}:${appId}:access-token`;
		return await this.get(cacheKey);
	},
	setAccessToken: async function(key, value, expired) {
		let { appId, platform } = key;
		let cacheKey = `uni-id:${platform}:${appId}:access-token`;
		return await this.set(cacheKey, value, expired);
	},
	getSessionKey: async function(key = {}) {
		let { appId, platform, openid } = key;
		let cacheKey = `uni-id:${platform}:${appId}:${openid}:session-key`;
		return await this.get(cacheKey);
	},
	setSessionKey: async function(key = {}) {
		let { appId, platform, openid } = key;
		let cacheKey = `uni-id:${platform}:${appId}:${openid}:session-key`;
		return await this.set(cacheKey, value, expired);
	}
}

// 获取uniPay实例
async function getUniPayInstance() {
	// 获取微信小程序的accessToken（有缓存）
	let accessToken = await getAccessTokenForCache();
	const uniPayInstance = uniPay.initWeixinVirtualPayment({
		...uniPayConifg,
		accessToken
	});
	return uniPayInstance;
}
// 获取微信小程序的accessToken（有缓存）
async function getAccessTokenForCache() {
	let cacheKey = {
		appId: uniPayConifg.appId,
		platform: "weixin-mp"
	}
	let accessToken;
	let cacheInfo = await opendbOpenData.getAccessToken(cacheKey);
	if (cacheInfo) {
		// 缓存有值
		accessToken = cacheInfo.access_token;
	} else {
		// 缓存无值
		let getAccessTokenRes = await getAccessToken(uniPayConifg);
		accessToken = getAccessTokenRes.accessToken;
		// 缓存accessToken
		await opendbOpenData.setAccessToken(cacheKey, {
			access_token: getAccessTokenRes.accessToken,
		}, getAccessTokenRes.expiresIn);
	}
	return accessToken;
}

// 获取微信小程序的accessToken（无缓存）
async function getAccessToken(data) {
	let {
		appId,
		secret,
		force_refresh,
	} = data;
	let res = await uniCloud.httpclient.request("https://api.weixin.qq.com/cgi-bin/stable_token", {
		method: 'POST',
		data: {
			appid: appId,
			secret: secret,
			grant_type: "client_credential",
			force_refresh
		},
		contentType: 'json',
		dataType: 'json',
	});
	let result = res.data || {};
	if (!result.access_token) {
		return {
			errCode: -1,
			errMsg: result.errmsg
		}
	}
	return {
		errCode: 0,
		errMsg: 'ok',
		accessToken: result.access_token,
		expiresIn: result.expires_in
	}
}

async function getSessionKey(openid) {
	let { session_key } = await opendbOpenData.getSessionKey({
		appId: uniPayConifg.appId,
		platform: "weixin-mp",
		openid
	});
	return session_key;
}

// 解密数据
function decrypt(data) {
	let paddedkey = config.notifyKey;
	if (paddedkey.length > 32) {
		paddedkey = paddedkey.substring(0, 32);
	}
	paddedkey = Buffer.from(paddedkey);
	let decrypted;
	try {
		const decipher = crypto.createDecipheriv('aes-256-ecb', paddedkey, '');
		decipher.setAutoPadding(false);

		let decrypted = decipher.update(data, 'base64');
		decrypted += decipher.final();

		const lastByte = decrypted.charCodeAt(decrypted.length - 1);
		const paddingSize = lastByte;
		decrypted = decrypted.slice(0, decrypted.length - paddingSize);
		try {
			decrypted = JSON.parse(decrypted);
		} catch (err) {}
		return decrypted;
	} catch (err) {
		console.error('解密失败: ', err)
		throw "解密失败";
	}
	return decrypted;
}

module.exports = {
	getUniPayInstance,
	getSessionKey,
	decrypt
}