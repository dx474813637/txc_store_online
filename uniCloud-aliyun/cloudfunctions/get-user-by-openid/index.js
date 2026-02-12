'use strict';
exports.main = async (event, context) => {
    const db = uniCloud.database();
    const dbCmd = db.command;

    // 1. 检查是否有 token，如果有则验证 token
    const { code, uniIdToken } = event;
    
    // 如果有 token，尝试通过 token 获取用户信息
    if (uniIdToken) {
        try {
            // 尝试从数据库中获取用户信息（简单的 token 验证）
            // 注意：这里使用简单的查询，实际项目中应该使用 uni-id 进行 token 验证
            const user = await db.collection('uni-id-users')
                .where({
                    token: uniIdToken
                })
                .field({
                    _id: 1,
                    username: 1,
                    nickname: 1,
                    avatar_file: 1,
                    mobile: 1,
                    email: 1,
                    wx_openid: 1,
                    wx_unionid: 1,
                    created_date: 1
                })
                .get();

            if (user.data.length > 0) {
                return {
                    code: 0,
                    data: user.data[0]
                };
            }
        } catch (error) {
            console.error('token 验证失败:', error);
            // token 验证失败，继续使用 code 登录
        }
    }

    // 2. 用 code 换取 openid
    if (!code) {
        return {
            code: 401,
            msg: '缺少code参数，需要重新登录'
        };
    }

    // 调用微信 API 获取 openid
    const wxConfig = {
        appid: 'wx912fd34606210493', // 你的小程序 appid
        secret: '75f97b4f0a0a4981bd63621a8b3fd3b5' // 你的小程序 appsecret
    };

    try {
        const result = await uniCloud.httpclient.request('https://api.weixin.qq.com/sns/jscode2session', {
            method: 'GET',
            data: {
                appid: wxConfig.appid,
                secret: wxConfig.secret,
                js_code: code,
                grant_type: 'authorization_code'
            },
            dataType: 'json'
        });

        if (result.status !== 200 || result.data.errcode) {
            return {
                code: 500,
                msg: '获取openid失败',
                error: result.data
            };
        }

        const { openid, session_key, unionid } = result.data;

        // 3. 查询用户信息
        const user = await db.collection('uni-id-users')
            .where({
                'wx_openid.mp': openid // 小程序 openid 存储路径
            })
            .field({
                _id: 1,
                username: 1,
                nickname: 1,
                avatar: 1,
                mobile: 1,
                email: 1,
                wx_openid: 1,
                wx_unionid: 1,
                created_date: 1
            })
            .get();

        if (user.data.length === 0) {
            return {
                code: 404,
                msg: '用户不存在',
                openid: openid // 返回openid，便于后续注册
            };
        }

        return {
            code: 0,
            data: user.data[0]
        };
    } catch (error) {
        console.error('登录失败:', error);
        return {
            code: 500,
            msg: '登录失败',
            error: error.message
        };
    }
};