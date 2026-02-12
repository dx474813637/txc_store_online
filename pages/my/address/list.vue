<template>
	<view class="w">
		<view class=" box-border u-p-30 list">
			<view v-if="addressList.length > 0">
				<view class="u-m-b-20" v-for="item in addressList" :key="item._id">
					<addressCard :address="item" @edit="editAddress(item)" @delete="deleteAddress(item._id)" @update="getAddressList(true)"></addressCard>
				</view>
				<view class="u-p-20"> 
					<u-loadmore :status="status" @loadmore="loadmore" />
				</view>
			</view>
			<view v-else class="u-p-40 u-text-center">
				<u-empty text="列表为空" mode="list"></u-empty> 
			</view>
		</view>
		<tabBar :customStyle="{'backgroundColor': 'transparent' }" :mainStyle="{'height': 'auto'}">
			<view class="u-p-l-30 u-p-r-30">
				<u-button type="primary" shape="circle" @click="$u.route('/pages/my/address/add')">新增地址</u-button> 
			</view>
		</tabBar>
	</view>
</template>

<script>
	import { store } from '@/uni_modules/uni-id-pages/common/store.js'
	export default {
		data() {
			return {
				status: 'loadmore',
				addressList: [],
				page: 1,
				pageSize: 10,
				total: 0,
				loading: false
			};
		},
		onLoad() {
			this.getAddressList();
			// 监听地址新增成功事件
			uni.$on('addressAdded', this.handleAddressAdded);
		},
		onUnload() {
			// 移除事件监听，避免内存泄漏
			uni.$off('addressAdded', this.handleAddressAdded);
		},
		onReachBottom() {
			if (this.status === 'loadmore') {
				this.loadmore();
			}
		},
		computed: { 
			userInfo() {
				return store.userInfo || {}
			}
		},
		methods: {
			async getAddressList(refresh = false) {
				if (this.loading) return;
				
				this.loading = true;
				
				try {
					// 获取用户ID（实际项目中应该从uni_id_token解析或从store中获取）
					const userInfo = this.userInfo;
					const user_id = userInfo._id || userInfo.user_id;
					
					if (!user_id) {
						uni.showToast({
							title: '请先登录',
							icon: 'none'
						});
						this.loading = false;
						return;
					}
					
					// 重置页码
					if (refresh) {
						this.page = 1;
						this.addressList = [];
					}
					
					// 调用云函数
					const res = await uniCloud.callFunction({
						name: 'address',
						data: {
							action: 'getAddressList',
							data: {
								user_id,
								page: this.page,
								pageSize: this.pageSize
							}
						}
					});
					
					if (res.result.code === 0) {
						const { list, total } = res.result.data;
						
						// 合并数据
						if (refresh) {
							this.addressList = list;
						} else {
							this.addressList = [...this.addressList, ...list];
						}
						
						// 更新状态
						this.total = total;
						this.page++;
						
						// 判断是否还有更多数据
						if (this.addressList.length >= total) {
							this.status = 'nomore';
						} else {
							this.status = 'loadmore';
						}
					} else {
						uni.showToast({
							title: res.result.msg || '获取地址列表失败',
							icon: 'none'
						});
					}
				} catch (error) {
					console.error('获取地址列表失败:', error);
					uni.showToast({
						title: '网络错误，请稍后重试',
						icon: 'none'
					});
				} finally {
					this.loading = false;
				}
			},
			loadmore() {
				if (this.status === 'loadmore' && !this.loading) {
					this.getAddressList();
				}
			},
			editAddress(item) {
				// 编辑地址逻辑
				console.log('编辑地址:', item);
				// 跳转到编辑页面，传递地址ID
				this.$u.route({
					url: '/pages/my/address/edit',
					params: { id: item._id }
				});
			},
			deleteAddress(id) {
				// 从列表中移除删除的地址
				this.addressList = this.addressList.filter(item => item._id !== id);
				// 如果删除后列表为空，更新状态
				if (this.addressList.length === 0) {
					this.status = 'nomore';
				}
			},
			handleAddressAdded() {
				// 地址新增成功，刷新地址列表
				this.getAddressList(true);
			}
		}
	}
</script>
<style lang="scss">
	page {
		background-color: #f8f8f8; 
		padding-bottom: 60px;
		}
</style>
<style lang="scss" scoped>
 
	
	.text-color {
		color: #999;
	}
</style>