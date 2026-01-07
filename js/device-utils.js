// 广告系统API配置
const API_CONFIG = {
    getAds: "http://10.100.164.6:8080/ad-management/api/external/api/getAds"
};

// 新增：动态获取项目上下文路径（适配任意环境，不硬编码）
function getContextPath() {
    const pathname = window.location.pathname;
    const contextPath = pathname.split('/')[1];
    return contextPath ? `/${contextPath}` : '';
}

// 1. 生成唯一设备ID（保留，作为用户唯一标识）
function getDeviceId() {
    let deviceId = localStorage.getItem('news_device_id');
    if (!deviceId) {
        deviceId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
        localStorage.setItem('news_device_id', deviceId);
    }
    return `user ${deviceId}`;
}

// 2. 上报用户行为（新增：上报成功后刷新广告）
function reportUserBehavior(tag, score) {
    const deviceId = getDeviceId();
    const requestData = {
        anonymousUserId: deviceId,
        tag: tag,
        score: score,
        platform: "news" // 标记为新闻平台
    };

    return fetch(API_CONFIG.getAds, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(requestData)
    })
        .then(res => {
            console.log('权重上报响应状态：', res.status);
            return res.json().catch(() => ({code: res.status, msg: '非JSON响应'}));
        })
        .then(data => {
            console.log('权重上报结果：', data);
            // 核心修改：上报成功后立即刷新所有广告，让权重生效
            if (data.code === 200) {
                refreshAdsOnPageChange();
                console.log('权重上报成功，已刷新广告列表');
            }
            return data;
        })
        .catch(err => {
            console.error('权重上报失败：', err);
            return {code: 500, msg: '接口异常'};
        });
}

// 3. 上报广告点击量（按广告系统格式，确保始终返回Promise）
function reportAdClick(adId, tag) {
    const deviceId = getDeviceId();
    const requestData = {
        anonymousUserId: deviceId,
        tag: tag,
        score: 1, // 点击行为默认score=1
        platform: "news",
        adClicks: [{adId: adId, clicks: 1}]
    };

    return fetch(API_CONFIG.getAds, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(requestData)
    })
        .then(res => res.json().catch(() => ({code: res.status, msg: '非JSON响应'})))
        .then(data => {
            console.log('点击量上报结果：', data);
            // 广告点击后也刷新广告
            if (data.code === 200) {
                refreshAdsOnPageChange();
                console.log('广告点击上报成功，已刷新广告列表');
            }
            return data;
        })
        .catch(err => {
            console.error('点击量上报失败：', err);
            return {code: 500, msg: '接口异常'}; // 即使报错也返回Promise
        });
}

// 4. 请求广告（核心：修复时序问题和显示逻辑）
function getRecommendAds(containerId, currentTag = 'others') {
    const deviceId = getDeviceId();
    const adContainer = document.getElementById(containerId);
    if (!adContainer) {
        console.warn('广告容器不存在:', containerId);
        return;
    }

    // 动态获取上下文 + 拼接图片路径
    const contextPath = getContextPath();
    const defaultAdImg = `${contextPath}/images/ad-default.jpg`;

    // 关键修复：不隐藏容器，避免不显示的问题
    // adContainer.style.display = 'none'; // 删除这行

    // 先显示加载中的广告，确保用户能看到
    adContainer.innerHTML = `
        <div class="news-card ad-card" data-tag="${currentTag}">
            <span class="ad-tag">广告</span>
            <img src="${defaultAdImg}" alt="广告加载中" class="news-img">
            <h3 class="news-title">【广告】加载中...</h3>
        </div>
    `;

    // 确保容器显示
    adContainer.style.display = 'block';

    // 请求广告（广告系统基于anonymousUserId返回聚合权重后的广告）
    fetch(API_CONFIG.getAds, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            anonymousUserId: deviceId,
            tag: currentTag,
            platform: "news",
            limit: 3 // 请求3个广告
        })
    })
        .then(res => res.json())
        .then(adData => {
            // 适配广告系统响应格式
            if (adData && adData.code === 200 && adData.ads && adData.ads.length > 0) {
                // 核心修改：前端强制截取前3个广告，解决返回5个的问题
                const filteredAds = adData.ads.slice(0, 3);
                // 随机选一个广告（从筛选后的3个里选）
                const randomAd = filteredAds[Math.floor(Math.random() * filteredAds.length)];

                // 渲染真实广告
                adContainer.innerHTML = `
                   <div class="news-card ad-card" data-adid="${randomAd.adId}" data-tag="${currentTag}">
                     <span class="ad-tag">广告</span>
                     <img src="${randomAd.url || defaultAdImg}" alt="广告" class="news-img">
                     <h3 class="news-title">
                            【广告】猜你喜欢${randomAd.title ? '：' + randomAd.title : ''}
                     </h3>
                   </div>
                `;
                console.log('广告加载成功:', containerId, randomAd.adId);
            } else {
                // 没有广告数据时显示默认广告
                console.warn('广告数据为空，显示默认广告:', containerId);
                adContainer.innerHTML = `
                    <div class="news-card ad-card" data-tag="${currentTag}">
                        <span class="ad-tag">广告</span>
                        <img src="${defaultAdImg}" alt="广告" class="news-img">
                        <h3 class="news-title">【广告】猜你喜欢</h3>
                    </div>
                `;
            }
        })
        .catch(err => {
            console.error('广告请求失败：', err);
            // 报错时也显示默认广告
            adContainer.innerHTML = `
                <div class="news-card ad-card" data-tag="${currentTag}">
                    <span class="ad-tag">广告</span>
                    <img src="${defaultAdImg}" alt="广告" class="news-img">
                    <h3 class="news-title">广告加载失败</h3>
                </div>
            `;
        })
        .finally(() => {
            // 确保容器总是显示
            adContainer.style.display = 'block';
        });
}

// 5. 页面切换时刷新广告（简化版本，避免重复调用）
function refreshAdsOnPageChange() {
    console.log('刷新页面广告...');

    // 刷新首页广告
    if (document.getElementById('index-ad-container')) {
        console.log('刷新首页广告');
        getRecommendAds('index-ad-container', 'digital');
    }
    // 刷新分类页广告
    document.querySelectorAll('[id^="ad-container-"]').forEach(container => {
        const tag = container.dataset.tag || 'others';
        console.log(`刷新分类广告: ${container.id}, tag: ${tag}`);
        getRecommendAds(container.id, tag);
    });
    // 刷新搜索页广告
    if (document.getElementById('search-ad-container')) {
        const keyword = document.querySelector('.search-container h2')?.innerText || '';
        let tag = 'others';
        if (keyword.includes('食品') || keyword.includes('美食')) tag = 'food';
        else if (keyword.includes('数码')) tag = 'digital';
        else if (keyword.includes('服装')) tag = 'clothes';
        else if (keyword.includes('美妆')) tag = 'makeup';
        else if (keyword.includes('运动')) tag = 'sport';
        else if (keyword.includes('书籍')) tag = 'book';
        console.log(`刷新搜索广告: keyword=${keyword}, tag=${tag}`);
        getRecommendAds('search-ad-container', tag);
    }
}

// 6. 只保留DOMContentLoaded中的初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOMContentLoaded - 初始化广告');

    // 只在这里初始化一次广告
    setTimeout(() => {
        refreshAdsOnPageChange();
    }, 100); // 轻微延迟确保DOM完全就绪

    // 导航点击刷新广告
    document.querySelectorAll('.nav a').forEach(link => {
        link.addEventListener('click', () => {
            // 延迟刷新，避免与页面跳转冲突
            setTimeout(refreshAdsOnPageChange, 50);
        });
    });
});

// 测试函数
function testTrackBehavior(tag = 'digital', score = 3) {
    reportUserBehavior(tag, score).then(data => {
        alert(data.code === 200 ? '上报成功' : `上报失败：${data.msg}`);
    });
}