// 引入微信虚拟支付模块
const wxpayVirtualUtil = require("./wxpay-virtual-util");

/**
 * 此云对象是演示如何调用微信虚拟支付其他API
 * 需要依赖公共模块 uni-pay 和 uni-config-center
 * 通过wxpayVirtualUtil.getUniPayInstance() 获取微信虚拟支付实例
 * 再通过 uniPayInstance.xxx 调用微信虚拟支付API
 */

module.exports = {
	_before: function() {

	},
	/**
	 * 查询用户代币余额
	 * @param {string} openid - 用户openid
	 */
	async queryUserBalance(data) {
		let {
			openid
		} = data;
		let userIp = this.getClientInfo().clientIP;
		let uniPayInstance = await wxpayVirtualUtil.getUniPayInstance();
		let res = await uniPayInstance.queryUserBalance({
			openid, // 用户openid
			userIp, // 用户IP
		});
		return res;
	},
	/**
	 * 扣减用户代币
	 * @param {string} openid - 用户openid
	 */
	async currencyPay(data) {
		let {
			openid
		} = data;
		let userIp = this.getClientInfo().clientIP;
		let outTradeNo = "test-" + Date.now(); // 商户订单号
		let payitem = JSON.stringify([{ "productid": "test001", "unit_price": 1, "quantity": 1 }]);
		let remark = "备注";
		let amount = 1; // 扣减的代币数量
		// 获取用户的sessionKey
		const session_key = await wxpayVirtualUtil.getSessionKey(openid);
		let uniPayInstance = await wxpayVirtualUtil.getUniPayInstance();
		let res = await uniPayInstance.currencyPay({
			openid, // 用户openid
			userIp, // 用户IP
			amount, // 扣减的代币数量
			outTradeNo, // 商户订单号
			payitem,
			remark,
			deviceType: 1, // 平台类型1-安卓 仅支持传1
			sessionKey: session_key
		});
		res.amount = amount;

		return res;
	},
	// // 打开下方注释可体验 撤回的扣减用户代币、赠送用户代币

	// /**
	//  * 撤回的扣减用户代币
	//  * @param {string} openid - 用户openid
	//  */
	// async cancelCurrencyPay(data) {
	// 	let {
	// 		openid,
	// 		outTradeNo
	// 	} = data;

	// 	let userIp = this.getClientInfo().clientIP;
	// 	let amount = 1; // 撤回扣减的代币数量

	// 	let timestampStr = Date.now().toString();
	// 	let lastFourDigits = timestampStr.substr(-4);

	// 	let uniPayInstance = await wxpayVirtualUtil.getUniPayInstance();
	// 	let res = await uniPayInstance.cancelCurrencyPay({
	// 		openid, // 用户openid
	// 		userIp, // 用户IP
	// 		amount, // 撤回扣减的代币数量
	// 		outTradeNo, // 商户订单号
	// 		outRefundNo: `${outTradeNo}-${lastFourDigits}`,
	// 		deviceType: 1, // 平台类型1-安卓 仅支持传1
	// 	});

	// 	return res;
	// },
	// /**
	//  * 赠送用户代币
	//  * @param {string} openid - 用户openid
	//  */
	// async presentCurrency(data) {
	// 	let {
	// 		openid
	// 	} = data;

	// 	let userIp = this.getClientInfo().clientIP;
	// 	let outTradeNo = "test-" + Date.now(); // 商户订单号
	// 	let amount = 1; // 赠送用户代币数量

	// 	let uniPayInstance = await wxpayVirtualUtil.getUniPayInstance();
	// 	let res = await uniPayInstance.presentCurrency({
	// 		openid, // 用户openid
	// 		userIp, // 用户IP
	// 		amount, // 赠送用户代币数量
	// 		outTradeNo, // 商户订单号
	// 		deviceType: 1, // 平台类型1-安卓 仅支持传1
	// 	});

	// 	return res;
	// },


}