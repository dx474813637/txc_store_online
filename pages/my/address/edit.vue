<template>
	<view class="u-p-30">
		<view class=" box-border u-radius-14 bg-white u-p-30 list">
			<u-form :model="form" ref="uForm" label-width="70px">
				<u-form-item label="所在地" prop="area_code">
					<uni-data-picker 
						:value="form.area_code" 
						placeholder="请选择所在地" 
						popup-title="请选择城市"  
						collection="opendb-city-china"
						field="code as value, name as text" 
						orderby="value asc" 
						:step-searh="true" 
						self-field="code"
						parent-field="parent_code" 
						@change="onchange"  
						:clear-icon="false"
					></uni-data-picker>
					<view class="mask"></view>
				</u-form-item>
				<u-form-item label="详细地址" prop="address" required>
					<u-input v-model="form.address" placeholder="详细地址与门牌号" type="textarea" clearable />
				</u-form-item>
				<u-form-item label="标签" prop="alias">
					<u-radio-group v-model="form.alias">
						<u-radio v-for="(item, index) in aliasList" shape="square" :key="index" :name="item.name"
							:disabled="item.disabled">
							{{ item.name }}
						</u-radio>
					</u-radio-group>
				</u-form-item>
				<u-form-item label="收货人" prop="name" required>
					<u-input v-model="form.name" placeholder="收货人" clearable />
				</u-form-item>
				<u-form-item label="手机号" prop="mobile" required>
					<view class="u-flex">
						<view class="u-m-r-12 text-base">+86</view>
						<view class="u-flex-1">
							<u-input v-model="form.mobile" type="number" placeholder="手机号" clearable />
						</view>
					</view>
				</u-form-item>
				<u-form-item :border-bottom="false">
					<u-checkbox label-size="14px" v-model="form.is_default" :disabled="false"
						shape="circle">设为默认地址</u-checkbox>
				</u-form-item>

			</u-form>
			<view class="u-m-b-30 u-m-t-40">
				<u-button type="primary" shape="circle" @click="submit">保存地址</u-button>
			</view>

			<view class="u-m-b-30">
				<u-button type="error" plain shape="circle" @click="deleteEvent">删除地址</u-button>
			</view>
		</view>
	</view>
</template>

<script>
	import { store } from '@/uni_modules/uni-id-pages/common/store.js'
	export default {
		data() {
			return {
				id: '',
				form: {
					name: '',
					province_code: '33',
					city_code: '3301',
					area_code: '330102',
					mobile: '',
					mobile_area_code: '+86',
					alias: '',
					address: '', 
					is_default: false
				},
				aliasList: [{
						name: '家',
						disabled: false
					},
					{
						name: '公司',
						disabled: false
					},
					{
						name: '学校',
						disabled: false
					},
				],
				rules: {
					name: [{
						required: true,
						message: '请输入收货人姓名',
						trigger: ['change', 'blur'],
					}],
					area_code: [{
						required: true,
						message: '请选择所在地',
						trigger: ['change', 'blur'],
					}],
					address: [{
						required: true,
						message: '请输入详细地址包括门牌号',
						trigger: ['change', 'blur'],
					}],
					mobile: [{
							required: true,
							message: '请输入手机号',
							trigger: ['change', 'blur'],
						},
						{
							validator: (rule, value, callback) => {
								return this.$u.test.mobile(value);
							},
							message: '手机号码不正确',
							trigger: ['change', 'blur'],
						}
					]
				}
			};
		},
		computed: { 
			userInfo() {
				return store.userInfo || {}
			}
		},
		onLoad(option) {
			// 获取页面传递的地址id
			this.id = option.id;
			// 获取地址详情
			this.getAddressDetail();
		},
		onReady() {
			this.$refs.uForm.setRules(this.rules); 
		},
		methods: {
			deleteEvent() {
				uni.showModal({
					title: '确认删除',
					content: '确定要删除这个地址吗？',
					confirmText: '删除',
					cancelText: '取消',
					confirmColor: '#FF3B30',
					success: (res) => {
						if (res.confirm) {
							this.handleDelete();
						}
					}
				});
			},
			handleDelete() {
				try {
					// 获取用户ID
					const userInfo = this.userInfo;
					const user_id = userInfo._id || userInfo.user_id;
					
					if (!user_id || !this.id) {
						uni.showToast({
							title: '缺少必要参数',
							icon: 'none'
						});
						return;
					}
					
					// 调用云函数删除地址
					uniCloud.callFunction({
						name: 'address',
						data: {
							action: 'deleteAddress',
							data: {
								_id: this.id,
								user_id
							}
						}
					}).then(res => {
						if (res.result.code === 0) {
							uni.showToast({
								title: '删除地址成功',
								icon: 'success'
							});
							// 触发地址删除成功事件，通知列表页面刷新
							uni.$emit('addressAdded');
							// 后退页面
							setTimeout(() => {
								uni.navigateBack();
							}, 1500);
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
					});
				} catch (error) {
					console.error('删除地址失败:', error);
					uni.showToast({
						title: '网络错误，请稍后重试',
						icon: 'none'
					});
				}
			},
			submit() {
				console.log(this.form)
				this.$refs.uForm.validate(valid => {
					if (valid) {
						this.updateAddress();
					} else {
						console.log('验证失败');
					}
				});
			},
			async updateAddress() {
				try {
					// 获取用户ID（实际项目中应该从uni_id_token解析或从store中获取）
					const userInfo = this.userInfo;
					const user_id = userInfo._id || userInfo.user_id;
					
					if (!user_id || !this.id) {
						uni.showToast({
							title: '缺少必要参数',
							icon: 'none'
						});
						return;
					}
					
					// 构建请求数据
					const requestData = {
						_id: this.id,
						user_id,
						...this.form
					};
					
					// 调用云函数
					const res = await uniCloud.callFunction({
						name: 'address',
						data: {
							action: 'updateAddress',
							data: requestData
						}
					});
					
					if (res.result.code === 0) {
						uni.showToast({
							title: '更新地址成功',
							icon: 'success'
						});
						// 触发地址更新成功事件，通知列表页面刷新
						uni.$emit('addressAdded');
						// 跳转回地址列表
						setTimeout(() => {
							uni.navigateBack();
						}, 1500);
					} else {
						uni.showToast({
							title: res.result.msg || '更新地址失败',
							icon: 'none'
						});
					}
				} catch (error) {
					console.error('更新地址失败:', error);
					uni.showToast({
						title: '网络错误，请稍后重试',
						icon: 'none'
					});
				}
			}, 
			onchange(e) {
				const value = e.detail.value
				console.log(e)
			},
			async getAddressDetail() {
				try {
					// 获取用户ID
					const userInfo = this.userInfo;
					const user_id = userInfo._id || userInfo.user_id;
					
					if (!user_id || !this.id) {
						uni.showToast({
							title: '缺少必要参数',
							icon: 'none'
						});
						return;
					}
					
					// 调用云函数获取地址详情
					const res = await uniCloud.callFunction({
						name: 'address',
						data: {
							action: 'getAddressById',
							data: {
								_id: this.id,
								user_id
							}
						}
					});
					console.log(res)
					if (res.result.code === 0) {
						// 将地址详情合并到form中
						this.form = {
							...this.form,
							...res.result.data
						};
					} else {
						uni.showToast({
							title: res.result.msg || '获取地址详情失败',
							icon: 'none'
						});
					}
				} catch (error) {
					console.error('获取地址详情失败:', error);
					uni.showToast({
						title: '网络错误，请稍后重试',
						icon: 'none'
					});
				}
			} 
		},
	}
</script>

<style lang="scss">
	page {
		background-color: #f8f8f8;
		.list {
			::v-deep {
				.u-form-item--left {
					align-items: start!important;
				}
				.input-value-border {
					border: 0;
					.arrow-area {
						display: none;
					}
					.text-color {
						color: #666;
					}
				}
			}
		}
		
	}
</style>
<style lang="scss" scoped>
	.mask {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		z-index: 50; 
	}
</style>