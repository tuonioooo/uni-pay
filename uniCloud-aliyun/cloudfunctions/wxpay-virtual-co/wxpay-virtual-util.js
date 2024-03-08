// 引入uniPay公共模块
const uniPay = require("uni-pay");
// 引入uniConfigCenter公共模块
const configCenter = require("uni-config-center");
// 获取uni-pay配置
const config = configCenter({ pluginId: 'uni-pay' }).requireFile('config.js');
// 获取微信虚拟支付配置
const uniPayConifg = config["wxpay-virtual"]["mp"] || config["wxpay-virtual"]["mp-weixin"];

// 获取uniPay实例
async function getUniPayInstance() {
	// 获取微信小程序的accessToken（有缓存）
	let accessToken = await getAccessToken();
	const uniPayInstance = uniPay.initWeixinVirtualPayment({
		...uniPayConifg,
		accessToken
	});
	return uniPayInstance;
}

// 获取sessionKey
async function getSessionKey(openid) {
	const uniPayCo = uniCloud.importObject("uni-pay-co");
	const { sessionKey } = await uniPayCo.getSessionKey({
		provider: "wxpay-virtual",
		provider_pay_type: "mp",
		openid
	});
	return sessionKey;
}

// 获取accessToken
async function getAccessToken() {
	const uniPayCo = uniCloud.importObject("uni-pay-co");
	const { accessToken } = await uniPayCo.getAccessToken({
		provider: "wxpay-virtual",
		provider_pay_type: "mp"
	});
	return accessToken;
}

module.exports = {
	getUniPayInstance,
	getSessionKey
}