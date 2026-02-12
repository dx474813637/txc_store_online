<template>
	<view class="u-radius-14 bg-white u-p-24 ">
		<view class="header u-m-b-20">
			<view class="u-flex u-m-b-20 u-flex-items-baseline">
				<view class="text-bold u-font-36">{{ address.name }}</view>
				<view class="text-base u-m-l-20">{{ address.mobile }}</view>
				<view v-if="address.alias" class="text-xs u-m-l-12 u-bg-gray u-p-l-8 u-p-r-8 u-p-t-2 u-p-b-2 u-radius-4">{{ address.alias }}</view>
			</view>
			<view class=" text-placeholder">
				<view v-if="address.formatted_address">{{ address.formatted_address }}</view>
				<view v-else>{{ address.address }}</view>
			</view>
		</view>
		<view class="u-border-top u-flex u-flex-between u-p-t-20">
			<view class="u-flex">
				<u-switch v-model="address.is_default" size="36" :loading="defaultLoading" @change="handleDefaultChange"></u-switch>
				<text class="u-p-l-12 text-placeholder">设为默认</text>
			</view>
			<view class=" u-flex">
				<view>
					<u-button type="primary" size="mini" @click="handleEdit">编 辑</u-button>
				</view>
				<view class="u-m-l-30">
					<u-button type="error" size="mini" @click="handleDelete">删 除</u-button>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { store } from '@/uni_modules/uni-id-pages/common/store.js'
	export default {
		name:"addressCard",
		props: {
			address: {
				type: Object,
				required: true
			}
		},
		data() {
			return {
				defaultLoading: false,
				deleteLoading: false
			};
		},
		computed: { 
			userInfo() {
				return store.userInfo || {}
			}
		},
		methods: {
			handleDefaultChange() {
				if (this.defaultLoading) return;
				
				this.defaultLoading = true;
				
				// 获取用户ID
				const userInfo = this.userInfo;
				const user_id = userInfo._id || userInfo.user_id;
				
				if (!user_id) {
					uni.showToast({
						title: '请先登录',
						icon: 'none'
					});
					this.defaultLoading = false;
					return;
				} 
				// 调用云函数更新默认地址
				uniCloud.callFunction({
					name: 'address',
					data: {
						action: 'updateAddress',
						data: {
							_id: this.address._id,
							user_id,
							is_default: this.address.is_default
						}
					}
				}).then(res => {
					if (res.result.code === 0) {
						uni.showToast({
							title: '设置默认地址成功',
							icon: 'success'
						});
						// 触发父组件更新列表
						this.$emit('update');
					} else {
						uni.showToast({
							title: res.result.msg || '设置默认地址失败',
							icon: 'none'
						});
						// 恢复原状态
						this.address.is_default = false;
					}
				}).catch(error => {
					console.error('设置默认地址失败:', error);
					uni.showToast({
						title: '网络错误，请稍后重试',
						icon: 'none'
					});
					// 恢复原状态
					this.address.is_default = false;
				}).finally(() => {
					this.defaultLoading = false;
				});
			},
			handleEdit() {
				this.$emit('edit', this.address);
			},
			handleDelete() {
				uni.showModal({
					title: '确认删除',
					content: '确定要删除这个地址吗？',
					confirmText: '删除',
					cancelText: '取消',
					confirmColor: '#FF3B30',
					success: (res) => {
						if (res.confirm) {
							this.deleteLoading = true;
							
							// 获取用户ID
							const userInfo = this.userInfo;
							const user_id = userInfo._id || userInfo.user_id;
							
							if (!user_id) {
								uni.showToast({
									title: '请先登录',
									icon: 'none'
								});
								this.deleteLoading = false;
								return;
							}
							
							// 调用云函数删除地址
							uniCloud.callFunction({
								name: 'address',
								data: {
									action: 'deleteAddress',
									data: {
										_id: this.address._id,
										user_id
									}
								}
							}).then(res => {
								if (res.result.code === 0) {
									uni.showToast({
										title: '删除地址成功',
										icon: 'success'
									});
									// 触发父组件更新列表
									this.$emit('delete', this.address._id);
								} else {
									uni.showToast({
										title: res.result.msg || '删除地址失败',
										icon: 'none'
									});
								}
							}).catch(error => {
								console.error('删除地址失败:', error);
								uni.showToast({
									title: '网络错误，请稍后重试',
									icon: 'none'
								});
							}).finally(() => {
								this.deleteLoading = false;
							});
						}
					}
				});
			}
		}
	}
</script>

<style lang="scss" scoped>
	.text-bold {
		font-weight: bold;
	}
	.text-placeholder {
		color: #999;
	}
</style>