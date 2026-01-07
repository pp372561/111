<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<!DOCTYPE html>
<html>
<head>
    <title>新闻首页</title>
    <link rel="stylesheet" href="<c:url value="/css/style.css"/>">
    <script src="<c:url value="/js/device-utils.js"/>"></script>
    <!-- 新增广告放大脚本 -->
    <script src="<c:url value="/js/ad-preview.js"/>"></script>
</head>
<body>
<%@ include file="/common/header.jsp" %>
<%@ include file="/common/cookie-modal.jsp" %>
<div class="index-container">
    <h2>头条新闻</h2>
    <div class="news-list">
        <%-- 广告卡片 --%>
        <div id="index-ad-container" class="news-card ad-card">
            <span class="ad-tag">广告</span>
            <img src="<c:url value="/images/ad-default.jpg"/>" alt="广告" class="news-img">
            <h3 class="news-title">【广告】猜你喜欢</h3>
        </div>

        <%-- 新闻列表（11条）--%>
        <c:choose>
            <c:when test="${empty newsList}">
                <div class="no-result">暂无新闻</div>
            </c:when>
            <c:otherwise>
                <c:forEach items="${newsList}" var="news" varStatus="status">
                    <div class="news-card">
                        <a href="<c:url value="/detail?id=${news.newsId}"/>">
                            <img src="<c:url value="/images/${news.coverImg}"/>" alt="${news.title}" class="news-img">
                            <h3 class="news-title">${news.title}</h3>
                        </a>
                    </div>
                </c:forEach>
            </c:otherwise>
        </c:choose>
    </div>

    <%-- 分页控件 --%>
    <div class="pagination">
        <button onclick="goPage(${pageNum - 1})" ${pageNum == 1 ? 'disabled' : ''}>上一页</button>
        <button onclick="goPage(${pageNum + 1})" ${pageNum == totalPage ? 'disabled' : ''}>下一页</button>
    </div>
</div>

<script>
    // 分页跳转
    function goPage(pageNum) {
        if (pageNum < 1 || pageNum > ${totalPage}) return;
        window.location.href = '<c:url value="/index"/>?pageNum=' + pageNum + '&pageSize=${pageSize}';
    }

    // Cookie弹窗逻辑
    document.addEventListener('DOMContentLoaded', function() {
        // 原有广告预览初始化
        if (window.initAdPreview) {
            setTimeout(initAdPreview, 300);
        }

        // 检查是否首次访问
        const hasSeenModal = localStorage.getItem('hasSeenWelcomeModal');

        // 如果是首次访问，显示弹窗
        if (!hasSeenModal) {
            // 延迟显示，确保DOM完全加载
            setTimeout(showWelcomeModal, 800);
        }

        // 绑定事件
        bindModalEvents();
    });

    // 显示欢迎弹窗
    function showWelcomeModal() {
        const overlay = document.getElementById('cookie-modal-overlay');
        const modal = document.getElementById('cookie-modal');

        if (overlay && modal) {
            // 显示遮罩层和弹窗
            overlay.style.display = 'block';
            modal.style.display = 'block';

            // 阻止页面滚动
            document.body.style.overflow = 'hidden';

            console.log('显示首次访问欢迎弹窗');
        }
    }

    // 关闭弹窗
    function closeWelcomeModal() {
        const overlay = document.getElementById('cookie-modal-overlay');
        const modal = document.getElementById('cookie-modal');

        if (overlay && modal) {
            // 隐藏遮罩层和弹窗
            overlay.style.display = 'none';
            modal.style.display = 'none';

            // 恢复页面滚动
            document.body.style.overflow = 'auto';

            // 标记用户已经看过弹窗（存储7天）
            localStorage.setItem('hasSeenWelcomeModal', 'true');

            console.log('关闭欢迎弹窗');
        }
    }

    // 绑定弹窗事件
    function bindModalEvents() {
        // 确定按钮
        const confirmBtn = document.getElementById('cookie-confirm-btn');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', closeWelcomeModal);
        }

        // 关闭按钮
        const closeBtn = document.querySelector('.cookie-close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', closeWelcomeModal);
        }

        // 点击遮罩层关闭（可选）
        const overlay = document.getElementById('cookie-modal-overlay');
        if (overlay) {
            overlay.addEventListener('click', closeWelcomeModal);
        }
    }
</script>

<%@ include file="/common/footer.jsp" %>
</body>
</html>