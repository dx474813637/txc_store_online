<script>
	import {mapState, mapGetters, mapMutations, mapActions} from 'vuex'
	export default {
		onLaunch: function() {
			console.log('App Launch')
			this.initUser()
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		},
		onUnload() {
			uni.removeStorageSync('subCurrent');
		},
		methods: {
			...mapActions({
				initUser: 'user/initUser',
				login: 'user/login',
			})
		}
	}
</script>

<style lang="scss">
	/*每个页面公共css */
	@import "uview-ui/index.scss";
	@import '@/common/ext.scss';
</style>