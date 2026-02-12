<template>
	<view class="tabbar" :style="[customStyle]">
		<view class="c-w" :style="[mainStyle]">
			<slot></slot>
		</view>
		
		<uv-safe-bottom ></uv-safe-bottom>
	</view>
</template>

<script>
	import {mapState, mapGetters, mapMutations} from 'vuex'
	export default {
		name: 'tabBar',
		props: {
			customStyle: {
				type: Object,
				defualt: () => {
					return {}
				}
			},
			mainStyle: {
				type: Object,
				defualt: () => {
					return {}
				}
			}, 
		},
		computed: { 
		},
		data() {
			return {
				active: 0
			};
		},
		created() {
			
		},
		methods: {
			
		}
	};
</script>

<style scoped lang="scss">
	.tabbar {
		position: fixed;
		left: 0;
		bottom: 0;
		width: 100%;
		box-sizing: border-box;
		background-color: #fff;
		z-index: 20;
	}
	.c-w {
		height: 60px;
		transition: all .3s;
	}
</style>
