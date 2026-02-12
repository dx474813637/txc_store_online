// 云对象教程: https://uniapp.dcloud.net.cn/uniCloud/cloud-obj
// jsdoc语法提示教程：https://ask.dcloud.net.cn/docs/#//ask.dcloud.net.cn/article/129
const uniCloud = require('uni-cloud-sdk')

module.exports = {
	_before: function () { // 通用预处理器

	},
	/**
	 * 生成群小程序码
	 * @param {string} qunhao 群号
	 * @returns {object} 返回结果
	 */
	async createQunQRCode(qunhao) {
		// 参数校验
		if (!qunhao) {
			return {
				errCode: 'PARAM_IS_NULL',
				errMsg: '群号不能为空'
			}
		}

		try {
			// 获取access_token
			const accessTokenResult = await uniCloud.httpclient.request('https://api.weixin.qq.com/cgi-bin/token', {
				method: 'GET',
				data: {
					grant_type: 'client_credential',
					appid: 'wx912fd34606210493', // 请替换为你的小程序appid
					secret: '75f97b4f0a0a4981bd63621a8b3fd3b5' // 请替换为你的小程序appsecret
				},
				dataType: 'json'
			})

			if (!accessTokenResult.data || !accessTokenResult.data.access_token) {
				return {
					errCode: 'GET_ACCESS_TOKEN_FAIL',
					errMsg: '获取access_token失败'
				}
			}

			const accessToken = accessTokenResult.data.access_token

			// 调用微信API生成小程序码
			const qrCodeResult = await uniCloud.httpclient.request('https://api.weixin.qq.com/wxa/getwxacodeunlimit', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				data: {
					scene: qunhao,
					page: 'pages/menu/menu',
					width: 430
				},
				params: {
					access_token: accessToken
				},
				responseType: 'arraybuffer'
			})

			if (qrCodeResult.status !== 200) {
				return {
					errCode: 'CREATE_QRCODE_FAIL',
					errMsg: '生成小程序码失败'
				}
			}

			// 上传到云存储
			const timestamp = Date.now()
			const fileName = `qun-qrcode/${qunhao}-${timestamp}.jpg`
			const uploadResult = await uniCloud.uploadFile({
				fileContent: qrCodeResult.data,
				cloudPath: fileName,
				bucketName: 'qunhao'
			})

			if (!uploadResult || !uploadResult.fileID) {
				return {
					errCode: 'UPLOAD_FAIL',
					errMsg: '上传小程序码失败'
				}
			}

			// 保存到云数据库
			const db = uniCloud.database()
			const insertResult = await db.collection('qunhao').add({
				createTime: new Date(),
				qunhao: qunhao,
				qrcode: uploadResult.fileID
			})

			return {
				errCode: 0,
				errMsg: 'success',
				data: {
					qunhao: qunhao,
					qrcode: uploadResult.fileID,
					_id: insertResult.id
				}
			}
		} catch (error) {
			console.error('生成群小程序码失败:', error)
			return {
				errCode: 'SYSTEM_ERROR',
				errMsg: '系统错误，请稍后重试'
			}
		}
	},
	/**
	 * 获取群列表
	 * @returns {object} 返回结果
	 */
	async getQunList() {
		try {
			const db = uniCloud.database()
			const result = await db.collection('qunhao').get()
			return {
				errCode: 0,
				errMsg: 'success',
				data: result.data
			}
		} catch (error) {
			console.error('获取群列表失败:', error)
			return {
				errCode: 'SYSTEM_ERROR',
				errMsg: '系统错误，请稍后重试'
			}
		}
	}
}
