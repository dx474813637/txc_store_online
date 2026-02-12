'use strict';
const db = uniCloud.database();
const addressCollection = db.collection('uni-id-address');
const dbCmd = db.command;

exports.main = async (event, context) => {
	const { action, data } = event;
	
	try {
		switch (action) {
				case 'addAddress':
					return await addAddress(data);
				case 'deleteAddress':
					return await deleteAddress(data);
				case 'updateAddress':
					return await updateAddress(data);
				case 'getAddressList':
					return await getAddressList(data);
				case 'getAddressById':
					return await getAddressById(data);
				default:
					return {
						code: 400,
						msg: '无效的操作类型'
					};
			}
	} catch (error) {
		console.error('操作失败:', error);
		return {
			code: 500,
			msg: '操作失败',
			error: error.message
		};
	}
};

/**
 * 添加地址
 * @param {Object} data 地址数据
 * @returns {Object} 操作结果
 */
async function addAddress(data) {
	// 验证必填字段
	const { name, mobile, area_code, address, user_id } = data;
	if (!name || !mobile || !area_code || !address || !user_id) {
		return {
			code: 400,
			msg: '缺少必填字段'
		};
	}
	
	// 构建地址数据
	const addressData = {
		user_id,
		name,
		mobile,
		area_code,
		address
	};
	
	// 可选字段
	if (data.alias) addressData.alias = data.alias;
	if (data.mobile_area_code) addressData.mobile_area_code = data.mobile_area_code;
	if (data.province_code) addressData.province_code = data.province_code;
	if (data.city_code) addressData.city_code = data.city_code;
	if (data.formatted_address) addressData.formatted_address = data.formatted_address;
	if (data.zip_code) addressData.zip_code = data.zip_code;
	if (data.email) addressData.email = data.email;
	
	// 处理默认地址逻辑
	if (data.is_default) {
		await addressCollection
			.where({ user_id, is_default: true })
			.update({ is_default: false });
		addressData.is_default = true;
	}
	
	// 插入地址
	const result = await addressCollection.add(addressData);
	
	return {
		code: 0,
		msg: '添加地址成功',
		data: {
			_id: result.id
		}
	};
}

/**
 * 删除地址
 * @param {Object} data 删除参数
 * @returns {Object} 操作结果
 */
async function deleteAddress(data) {
	const { _id, user_id } = data;
	
	// 验证参数
	if (!_id || !user_id) {
		return {
			code: 400,
			msg: '缺少必填参数'
		};
	}
	
	// 删除地址
	const result = await addressCollection
		.where({ _id, user_id })
		.remove();
	
	if (result.deleted === 0) {
		return {
			code: 404,
			msg: '地址不存在或无权限删除'
		};
	}
	
	return {
		code: 0,
		msg: '删除地址成功'
	};
}

/**
 * 更新地址
 * @param {Object} data 更新数据
 * @returns {Object} 操作结果
 */
async function updateAddress(data) {
	const { _id, user_id } = data;
	
	// 验证参数
	if (!_id || !user_id) {
		return {
			code: 400,
			msg: '缺少必填参数'
		};
	}
	
	// 构建更新数据
	const updateData = {};
	
	// 只更新提供的字段，避免不必要的更新
	const updatableFields = ['name', 'alias', 'mobile', 'mobile_area_code', 'province_code', 'city_code', 'area_code', 'address', 'formatted_address', 'zip_code', 'email'];
	for (const field of updatableFields) {
		if (data[field] !== undefined) {
			updateData[field] = data[field];
		}
	}
	
	// 处理默认地址逻辑
	if (data.is_default) {
		await addressCollection
			.where({ user_id, is_default: true })
			.update({ is_default: false });
		updateData.is_default = true;
	} else if (data.is_default === false) {
		updateData.is_default = false;
	}
	
	// 如果没有需要更新的字段，直接返回
	if (Object.keys(updateData).length === 0) {
		return {
			code: 400,
			msg: '没有需要更新的字段'
		};
	}
	
	// 更新地址
	const result = await addressCollection
		.where({ _id, user_id })
		.update(updateData);
	
	if (result.updated === 0) {
		return {
			code: 404,
			msg: '地址不存在或无权限更新'
		};
	}
	
	return {
		code: 0,
		msg: '更新地址成功'
	};
}

/**
 * 查询地址列表
 * @param {Object} data 查询参数
 * @returns {Object} 操作结果
 */
async function getAddressList(data) {
	const { user_id, page = 1, pageSize = 10 } = data;
	
	// 验证参数
	if (!user_id) {
		return {
			code: 400,
			msg: '缺少用户ID'
		};
	}
	
	// 计算跳过的记录数
	const skip = (page - 1) * pageSize;
	
	// 构建查询条件
	const query = addressCollection.where({ user_id });
	
	// 并行执行查询和计数
	const [listResult, countResult] = await Promise.all([
		query
			.skip(skip)
			.limit(pageSize)
			.orderBy('is_default', 'desc')
			.orderBy('create_time', 'desc')
			.get(),
		query.count()
	]);
	
	return {
		code: 0,
		msg: '查询成功',
		data: {
			list: listResult.data,
			total: countResult.total,
			page,
			pageSize
		}
	};
}

/**
 * 根据地址ID查询详情
 * @param {Object} data 查询参数
 * @returns {Object} 操作结果
 */
async function getAddressById(data) {
	const { _id, user_id } = data;
	
	// 验证参数
	if (!_id || !user_id) {
		return {
			code: 400,
			msg: '缺少必填参数'
		};
	}
	
	// 查询地址详情
	const result = await addressCollection
		.where({ _id, user_id })
		.get();
	
	if (result.data.length === 0) {
		return {
			code: 404,
			msg: '地址不存在或无权限查看'
		};
	}
	
	return {
		code: 0,
		msg: '查询成功',
		data: result.data[0]
	};
}
