# uni-pay

[![](https://img.shields.io/badge/uni--app-插件市场-green.svg)](https://ext.dcloud.net.cn/plugin?id=5630)
![](https://img.shields.io/badge/license-MIT-blue.svg)

`uni-pay` 是由 DCloud 官方推出的基于 **uni-app** 和 **uniCloud** 的统一支付组件库。它旨在为开发者提供一套简单、统一且安全的支付接入方案。

## 🚀 特性

- **统一 API**：一套代码同时支持微信支付和支付宝支付，屏蔽平台差异。
- **全端支持**：覆盖 App、微信小程序、支付宝小程序、H5 等主流平台。
- **云端闭环**：结合 uniCloud 云对象/云函数，自动处理支付签名、异步回调及订单校验。
- **场景丰富**：支持普通支付、余额支付、退款、支付查询、发货提醒等。
- **安全防范**：内置证书管理与签名验证逻辑，确保支付流程符合金融安全标准。

---

## 📦 安装与配置

### 1. 导入插件
推荐通过 [uni-app 插件市场](https://ext.dcloud.net.cn/plugin?id=5630) 直接导入到你的项目中。

### 2. 初始化 uniCloud 环境
确保你的项目已关联 uniCloud 服务空间（腾讯云或阿里云均可）。

### 3. 配置证书
在 `uni-config-center/uni-pay/config.json` 中配置你的微信/支付宝支付参数：
- AppID / 商户号 (mch_id)
- API 密钥 / V3 密钥
- 支付证书 (.p12 / .pem)

---
