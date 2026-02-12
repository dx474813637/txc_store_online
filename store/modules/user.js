// import * as apis from '@/config/api'

// 创建uni-id-co云对象实例
const uniIdCo = uniCloud.importObject('uni-id-co'); 
import { store, mutations as mutationsO } from '@/uni_modules/uni-id-pages/common/store.js'
let state = {
    name: 'xx',
    userInfo: null,
    isLoggedIn: false
},
getters = {
    getUserInfo: state => state.userInfo,
    getIsLoggedIn: state => state.isLoggedIn
},
mutations = {
    setUserInfo(state, data) {
        state.userInfo = data;
        state.isLoggedIn = true;
    },
    clearUserInfo(state) {
        state.userInfo = null;
        state.isLoggedIn = false;
    }
},
actions = { 
    // 初始化用户信息
    async initUser({ dispatch, commit, state }) {
		console.log(1,store)
        const uniIdToken = uni.getStorageSync('uni_id_token');
        
        if (uniIdToken) {
            try {
                // 通过云函数验证token并获取用户信息
                const res = await uniCloud.callFunction({
                    name: 'get-user-by-openid',
                    data: {
                        uniIdToken
                    }
                });
				console.log(res)
                if (res.result.code === 0) {
                    // token有效，保存用户信息
                    commit('setUserInfo', res.result.data);
                    console.log('通过token获取用户信息成功:', res.result.data);
					uni.setStorageSync('uni-id-pages-userInfo', res.result.data)
                    return res.result.data;
                } else {
                    // token无效，清除token
                    uni.removeStorageSync('uni_id_token');
                    commit('clearUserInfo');
                    console.log('token无效，需要重新登录');
                }
            } catch (error) {
                console.error('获取用户信息失败:', error);
                uni.removeStorageSync('uni_id_token');
                commit('clearUserInfo');
            }
        }

        // 没有token或token无效，尝试自动登录
        return dispatch('login');
    },
    
    // 登录
    login({ dispatch, commit, state }) {
        return new Promise((resolve, reject) => {
            uni.login({
                provider: 'weixin',
                success: async (loginRes) => {
                    const code = loginRes.code;
                    console.log('获取code：', code)
                    // 调用云函数
                    const token = await dispatch('loginByWeixin', code);
                    
                    if (token) {
						
						// await dispatch('initUser', token)
                        resolve(token);
                    } else {
                        reject('登录失败');
                    }
                },
                fail: (err) => {
                    console.error('登录失败:', err);
                    reject(err);
                }
            });
        });
    },
    
    // 通过微信code登录
    async loginByWeixin({ commit, state }, code) {
        try {
            const res = await uniIdCo.loginByWeixin({
                code
            });
			// console.log('xx', res)
            if (res.errCode === 0) {
				mutationsO.loginSuccess({...res, autoBack: false})
				return res.newToken.token;
                // 登录成功，保存token和用户信息
                // uni.setStorageSync('uni_id_token', res.newToken.token);
                // uni.setStorageSync('uni_id_token_expired', res.newToken.tokenExpired);
                // console.log('wx openid 登录成功');
				
                // commit('setUserInfo', res.user);
                return res.newToken.token;
            } else {
                console.error('登录失败:', res.msg);
                uni.showToast({
                    title: res.msg,
                    icon: 'none'
                });
                
                // 登录失败，跳转到登录页面
                uni.navigateTo({
                    url: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd'
                });
            }
        } catch (error) {
            console.error('登录失败:', error);
            uni.showToast({
                title: '登录失败，请重试',
                icon: 'none'
            });
            
            // 登录失败，跳转到登录页面
            uni.navigateTo({
                url: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd'
            });
        }
    }
}
export default {
    namespaced: true,
    state,
    getters,
    mutations,
    actions
}