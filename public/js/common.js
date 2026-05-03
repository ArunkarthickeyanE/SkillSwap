// Common JS for all pages
const checkAuth = () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    
    // If on a protected page and no token, redirect to auth
    const protectedPages = ['dashboard.html', 'profile.html', 'requests.html'];
    const currentPage = window.location.pathname.split('/').pop();
    
    if (protectedPages.includes(currentPage) && !token) {
        window.location.href = 'auth.html';
    }

    return { token, user };
};

const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
};

const updateNavbar = () => {
    const { token, user } = checkAuth();
    const navLinks = document.getElementById('nav-links');
    
    if (token && user && navLinks) {
        navLinks.innerHTML = `
            <li><a href="skills.html">Browse</a></li>
            <li><a href="dashboard.html">Dashboard</a></li>
            <li><a href="requests.html">Requests</a></li>
            <li><a href="#" onclick="logout()" class="btn btn-outline">Logout</a></li>
        `;
    }
};

document.addEventListener('DOMContentLoaded', updateNavbar);
