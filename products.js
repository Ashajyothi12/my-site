// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBX3-3otVICpHiX8MBBzYksA5feVk2Vz2M",
    authDomain: "gurungbazaar-84ade.firebaseapp.com",
    projectId: "gurungbazaar-84ade",
    storageBucket: "gurungbazaar-84ade.appspot.com",
    messagingSenderId: "867904536471",
    appId: "1:867904536471:web:b7f83d8e10995b80358ed2",
    measurementId: "G-XYECY5GG4B",
    databaseURL: "https://gurungbazaar-84ade-default-rtdb.firebaseio.com/"
};
// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();
// Shopping cart
let cart = JSON.parse(localStorage.getItem('gurungbazaar-cart')) || [];
let currentCategory = null;
let currentSubcategory = null;
let currentPage = 1;
const productsPerPage = 20;
// Initialize the page
document.addEventListener('DOMContentLoaded', () => {
    // Load categories and products from Firebase
    loadCategoriesFromFirebase();
    loadInitialProducts();
    updateCartCount();
    setupSubcategoryImageClicks();
    
    // Only load these on the homepage
    if (!window.location.hash || window.location.hash === '#') {
        loadWeeklyDiscounts();
        loadNewArrivals();
        setupDiscountsPage();
        initNewArrivalsScrolling();
        loadCategorySections();
    }
    
    // Initialize mobile menu toggle
    document.getElementById('mobileMenuToggle')?.addEventListener('click', function() {
        document.getElementById('categorySidebar').classList.toggle('active');
    });
    
    // Initialize search functionality
    document.getElementById('searchForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        const searchTerm = document.getElementById('searchInput').value.trim().toLowerCase();
        searchProducts(searchTerm);
    });
});
// Update the main category click handler
document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', function(e) {
        e.preventDefault();
        const categorySlug = this.dataset.category;
        
        // Get the category data
        const categoriesRef = database.ref('categories');
        categoriesRef.once('value', (snapshot) => {
            const categoriesData = snapshot.val();
            if (categoriesData) {
                let foundCategory = null;
                
                // Find the clicked category
                Object.keys(categoriesData).forEach(categoryId => {
                    const category = categoriesData[categoryId];
                    if (category.slug === categorySlug) {
                        foundCategory = category;
                    }
                });
                
                if (foundCategory) {
                    // Check if category has subcategories
                    if (foundCategory.subcategories && Object.keys(foundCategory.subcategories).length > 0) {
                        // Hide main content and show subcategories page
                        document.getElementById('heroSection').classList.add('hidden');
                        document.getElementById('homepageContent').classList.add('hidden');
                        document.querySelector('.category-sidebar').classList.add('hidden');
                        document.querySelector('.products-content').classList.add('hidden');
                        
                        // Show the subcategories page
                        showSubcategoriesPage(foundCategory);
                    } else {
                        // If no subcategories, navigate directly to products
                        window.location.hash = `#${categorySlug}`;
                    }
                }
            }
        });
    });
});
// Load initial products based on URL hash or show all products
function loadInitialProducts() {
    const hash = window.location.hash.substring(1);
    const heroSection = document.getElementById('heroSection');
    const homepageContent = document.getElementById('homepageContent');
    const categorySidebar = document.querySelector('.category-sidebar');
    const subcategoriesPage = document.getElementById('subcategoriesDisplayPage');
    const productsContent = document.querySelector('.products-content');
    
    // Hide all sections initially
    heroSection.classList.add('hidden');
    homepageContent.classList.add('hidden');
    categorySidebar.classList.add('hidden');
    if (subcategoriesPage) subcategoriesPage.classList.add('hidden');
    if (productsContent) productsContent.classList.add('hidden');
    
    if (!hash) {
        // Show homepage content on homepage
        heroSection.classList.remove('hidden');
        homepageContent.classList.remove('hidden');
        return;
    }
    
    // Handle category/subcategory navigation
    const categoriesRef = database.ref('categories');
    categoriesRef.once('value', (snapshot) => {
        const categoriesData = snapshot.val();
        if (categoriesData) {
            let foundCategory = null;
            let foundSubcategory = null;
            
            Object.keys(categoriesData).forEach(categoryId => {
                const category = categoriesData[categoryId];
                if (category.slug === hash) {
                    foundCategory = category;
                }
                
                if (category.subcategories) {
                    Object.keys(category.subcategories).forEach(subcatId => {
                        const subcategory = category.subcategories[subcatId];
                        if (subcategory.slug === hash) {
                            foundCategory = category;
                            foundSubcategory = subcategory;
                        }
                    });
                }
            });
            
            if (foundSubcategory) {
                // This is a subcategory, show products for this subcategory
                categorySidebar.classList.remove('hidden');
                loadProductsBySubcategory(foundCategory, foundSubcategory);
            } else if (foundCategory) {
                // This is a category
                if (foundCategory.subcategories && Object.keys(foundCategory.subcategories).length > 0) {
                    // Show subcategories page
                    showSubcategoriesPage(foundCategory);
                } else {
                    // If no subcategories, load products directly
                    categorySidebar.classList.remove('hidden');
                    loadProductsByCategory(foundCategory.slug);
                }
            } else {
                // If no category found, don't show all products - just show homepage
                heroSection.classList.remove('hidden');
                homepageContent.classList.remove('hidden');
            }
        }
    });
}
// Add this script to handle home navigation
document.addEventListener('DOMContentLoaded', function() {
    // Find all home links in the page
    const homeLinks = document.querySelectorAll('a[href="#"], .footer-links a[href="/"], .logo');
    
    // Add click event to all home links
    homeLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            navigateToHome();
        });
    });
    
    // Function to navigate to home
    function navigateToHome() {
        // Show homepage content
        document.getElementById('homepageContent').classList.remove('hidden');
        
        // Hide category-specific content if visible
        const productsContent = document.querySelector('.products-content');
        if (productsContent) {
            productsContent.classList.add('hidden');
        }
        
        // Show hero section
        document.getElementById('heroSection').classList.remove('hidden');
        
        // Hide admin panels if visible
        const categoriesPanel = document.getElementById('categoriesPanel');
        const productsPanel = document.getElementById('productsPanel');
        if (categoriesPanel) categoriesPanel.style.display = 'none';
        if (productsPanel) productsPanel.style.display = 'none';
        
        // Reset breadcrumb
        const breadcrumb = document.getElementById('breadcrumb');
        if (breadcrumb) breadcrumb.innerHTML = '';
        
        // Reset category title
        const categoryTitle = document.getElementById('categoryTitle');
        if (categoryTitle) categoryTitle.innerHTML = '';
        
        // Clear products grid
        const productsGrid = document.getElementById('productsGrid');
        if (productsGrid) productsGrid.innerHTML = '';
        
        // Hide category sidebar
        const categorySidebar = document.querySelector('.category-sidebar');
        if (categorySidebar) categorySidebar.classList.remove('active');
        
        // Scroll to top of page
        window.scrollTo(0, 0);
        
        // Reload discounts and categories if not already loaded
        const discountsGrid = document.getElementById('discountsGrid');
        if (discountsGrid && discountsGrid.children.length === 0) {
            loadWeeklyDiscounts();
        }
        
        const categorySections = document.getElementById('categorySections');
        if (categorySections && categorySections.children.length === 0) {
            loadCategorySections();
        }
        
        // Update URL without reloading page
        window.history.pushState(null, null, window.location.pathname);
    }
});
// Function to render products with pagination
function renderProductsWithPagination(products, targetGridId = 'productsGrid') {
    const grid = document.getElementById(targetGridId);
    if (!grid) return;
    
    // Clear existing pagination if any
    const existingPagination = grid.parentNode.querySelector('.pagination-container');
    if (existingPagination) {
        existingPagination.remove();
    }
    
    // Calculate total pages
    const productArray = Object.keys(products).map(key => ({id: key, ...products[key]}));
    const totalPages = Math.ceil(productArray.length / productsPerPage);
    
    // Get products for current page
    const startIndex = (currentPage - 1) * productsPerPage;
    const endIndex = Math.min(startIndex + productsPerPage, productArray.length);
    const currentProducts = productArray.slice(startIndex, endIndex);
    
    // Convert back to object format for renderProducts function
    const productsObj = {};
    currentProducts.forEach(product => {
        productsObj[product.id] = product;
    });
    
    // Render the products
    renderProducts(productsObj, targetGridId);
    
    // Add pagination if needed
    if (productArray.length > productsPerPage) {
        const paginationContainer = document.createElement('div');
        paginationContainer.className = 'pagination-container';
        
        paginationContainer.innerHTML = `
            <button class="pagination-btn prev-btn" ${currentPage === 1 ? 'disabled' : ''}>
                <i class="fas fa-chevron-left"></i>
            </button>
            <div class="pagination-pages">
                ${generatePageNumbers(currentPage, totalPages)}
            </div>
            <button class="pagination-btn next-btn" ${currentPage === totalPages ? 'disabled' : ''}>
                <i class="fas fa-chevron-right"></i>
            </button>
            <div class="page-info">Page ${currentPage} of ${totalPages}</div>
        `;
        
        grid.parentNode.appendChild(paginationContainer);
        
        // Add event listeners
        paginationContainer.querySelector('.prev-btn').addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                renderProductsWithPagination(products, targetGridId);
                window.scrollTo(0, grid.offsetTop - 100);
            }
        });
        
        paginationContainer.querySelector('.next-btn').addEventListener('click', () => {
            if (currentPage < totalPages) {
                currentPage++;
                renderProductsWithPagination(products, targetGridId);
                window.scrollTo(0, grid.offsetTop - 100);
            }
        });
        
        // Add event listeners to page numbers
        paginationContainer.querySelectorAll('.page-number').forEach(pageEl => {
            pageEl.addEventListener('click', () => {
                const page = parseInt(pageEl.dataset.page);
                if (page !== currentPage) {
                    currentPage = page;
                    renderProductsWithPagination(products, targetGridId);
                    window.scrollTo(0, grid.offsetTop - 100);
                }
            });
        });
    }
}
// Helper function to generate page numbers with ellipsis
function generatePageNumbers(currentPage, totalPages) {
    let pagesHtml = '';
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
        // Show all pages
        for (let i = 1; i <= totalPages; i++) {
            pagesHtml += `<div class="page-number ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</div>`;
        }
    } else {
        // Always show first page
        pagesHtml += `<div class="page-number ${1 === currentPage ? 'active' : ''}" data-page="1">1</div>`;
        
        if (currentPage > 3) {
            pagesHtml += `<div class="page-number disabled">...</div>`;
        }
        
        // Calculate start and end of visible page range
        let startPage = Math.max(2, currentPage - 1);
        let endPage = Math.min(totalPages - 1, currentPage + 1);
        
        // Adjust if we're at the beginning
        if (currentPage <= 3) {
            endPage = 4;
        }
        
        // Adjust if we're at the end
        if (currentPage >= totalPages - 2) {
            startPage = totalPages - 3;
        }
        
        // Generate middle pages
        for (let i = startPage; i <= endPage; i++) {
            pagesHtml += `<div class="page-number ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</div>`;
        }
        
        if (currentPage < totalPages - 2) {
            pagesHtml += `<div class="page-number disabled">...</div>`;
        }
        
        // Always show last page
        pagesHtml += `<div class="page-number ${totalPages === currentPage ? 'active' : ''}" data-page="${totalPages}">${totalPages}</div>`;
    }
    
    return pagesHtml;
}
// Load categories from Firebase
function loadCategoriesFromFirebase() {
    const categoriesRef = database.ref('categories');
    
    categoriesRef.on('value', (snapshot) => {
        const categoriesData = snapshot.val();
        if (categoriesData) {
            renderCategories(categoriesData);
        }
    });
}
// Update the hashchange event listener
window.addEventListener('hashchange', function() {
    const hash = window.location.hash.substring(1);
    const heroSection = document.getElementById('heroSection');
    const homepageContent = document.getElementById('homepageContent');
    const categorySidebar = document.querySelector('.category-sidebar');
    const subcategoriesPage = document.getElementById('subcategoriesDisplayPage');
    const productsContent = document.querySelector('.products-content');
    
    // Hide all sections first
    heroSection.classList.add('hidden');
    homepageContent.classList.add('hidden');
    categorySidebar.classList.add('hidden');
    if (subcategoriesPage) subcategoriesPage.classList.add('hidden');
    if (productsContent) productsContent.classList.add('hidden');
    
    if (!hash || hash === '') {
        // Show homepage content when back to root
        heroSection.classList.remove('hidden');
        homepageContent.classList.remove('hidden');
        return;
    }
    
    // Check if this is a category or subcategory
    const categoriesRef = database.ref('categories');
    
    categoriesRef.once('value', (snapshot) => {
        const categoriesData = snapshot.val();
        if (categoriesData) {
            let foundCategory = null;
            let foundSubcategory = null;
            
            // First check if it's a subcategory
            Object.keys(categoriesData).forEach(categoryId => {
                const category = categoriesData[categoryId];
                if (category.subcategories) {
                    Object.keys(category.subcategories).forEach(subcatId => {
                        const subcategory = category.subcategories[subcatId];
                        if (subcategory.slug === hash) {
                            foundCategory = category;
                            foundSubcategory = subcategory;
                        }
                    });
                }
            });
            
            if (foundSubcategory) {
                // This is a subcategory, show products for this subcategory
                categorySidebar.classList.remove('hidden');
                loadProductsBySubcategory(foundCategory, foundSubcategory);
            } else {
                // Check if it's a category
                Object.keys(categoriesData).forEach(categoryId => {
                    const category = categoriesData[categoryId];
                    if (category.slug === hash) {
                        foundCategory = category;
                    }
                });
                
                if (foundCategory) {
                    // This is a category - check if it has subcategories
                    if (foundCategory.subcategories && Object.keys(foundCategory.subcategories).length > 0) {
                        // Show subcategories page instead of products
                        showSubcategoriesPage(foundCategory);
                    } else {
                        // If no subcategories, load products directly
                        categorySidebar.classList.remove('hidden');
                        loadProductsByCategory(foundCategory.slug);
                    }
                } else {
                    // If no category found, show homepage
                    heroSection.classList.remove('hidden');
                    homepageContent.classList.remove('hidden');
                }
            }
        }
    });
});
// Load all products from Firebase (initial load)
function loadProductsFromFirebase() {
    const categorySidebar = document.querySelector('.category-sidebar');
    const subcategoriesPage = document.getElementById('subcategoriesDisplayPage');
    
    // Hide other pages
    document.getElementById('homepageContent').classList.add('hidden');
    document.getElementById('heroSection').classList.add('hidden');
    if (subcategoriesPage) subcategoriesPage.classList.add('hidden');
    
    categorySidebar.classList.remove('hidden'); // Show sidebar
    document.querySelector('.products-content').classList.remove('hidden'); // Show products content
    const productsRef = database.ref('products');
    
    productsRef.on('value', (snapshot) => {
        const productsData = snapshot.val();
        if (productsData) {
            renderProducts(productsData);
            
            // Simplified breadcrumb without "All Products" label
            const breadcrumb = document.getElementById('breadcrumb');
            const title = document.getElementById('categoryTitle');
            // Add event listener to breadcrumb
            breadcrumb.querySelector('a').addEventListener('click', (e) => {
                e.preventDefault();
                window.location.hash = '';
                location.reload();
            });
            
            // Reset current category/subcategory
            currentCategory = null;
            currentSubcategory = null;
            
            // Show all categories in sidebar when viewing all products
            showAllCategoriesInSidebar();
        }
    });
}
// Function to show subcategories page
function showSubcategoriesPage(category) {
    // Hide ALL other pages
    document.getElementById('heroSection').classList.add('hidden');
    document.getElementById('homepageContent').classList.add('hidden');
    document.querySelector('.category-sidebar').classList.add('hidden');
    document.querySelector('.products-content').classList.add('hidden');
    
    // Show ONLY the subcategories page
    const subcategoriesPage = document.getElementById('subcategoriesDisplayPage');
    subcategoriesPage.classList.remove('hidden');
    
    // Update URL hash
    window.location.hash = category.slug;
    
    // Update breadcrumb and title
    const breadcrumb = document.getElementById('subcategoriesBreadcrumb');
    const title = document.getElementById('subcategoriesTitle');
    
    breadcrumb.innerHTML = `
        <a href="#">Home</a>
        <span>›</span>
        <span>${category.name}</span>
    `;
    
    title.textContent = category.name;
    
    // Add event listener to breadcrumb
    breadcrumb.querySelector('a').addEventListener('click', (e) => {
        e.preventDefault();
        window.location.hash = '';
        location.reload();
    });
    
    // Load and display subcategories
    const grid = document.getElementById('subcategoriesGrid');
    grid.innerHTML = '';
    
    if (category.subcategories && Object.keys(category.subcategories).length > 0) {
        Object.keys(category.subcategories).forEach(subcatId => {
            const subcategory = category.subcategories[subcatId];
            
            const card = document.createElement('div');
            card.className = 'subcategory-card';
            
            // Get product count for this subcategory
            const productCount = getProductCountForSubcategory(category.name, subcategory.name);
            
            card.innerHTML = `
                <div class="subcategory-image">
                    <img src="${subcategory.imageUrl || 'https://via.placeholder.com/200x150?text=Subcategory'}" alt="${subcategory.name}">
                </div>
                <div class="subcategory-info">
                    <h3 class="subcategory-name">${subcategory.name}</h3>
                    <div class="subcategory-count">${productCount} products</div>
                </div>
            `;
            
            card.addEventListener('click', () => {
                // Hide ALL pages including subcategories page
                document.getElementById('heroSection').classList.add('hidden');
                document.getElementById('homepageContent').classList.add('hidden');
                document.getElementById('subcategoriesDisplayPage').classList.add('hidden');
                
                // Load products for this subcategory
                loadProductsBySubcategory(category, subcategory);
                
                // Update URL
                window.location.hash = subcategory.slug;
            });
            
            grid.appendChild(card);
        });
    } else {
        grid.innerHTML = '<p>No subcategories found.</p>';
    }
}
// Function to get product count for a subcategory
function getProductCountForSubcategory(categoryName, subcategoryName) {
    // This is a placeholder - you'll need to implement this based on your data structure
    // You might need to query your products and count those that match the category and subcategory
    return "10+"; // Placeholder value
}
// Render categories in navigation and sidebar
function renderCategories(categories) {
    const nav = document.getElementById('categoryNav');
    const list = document.getElementById('categoryList');
    
    nav.innerHTML = '';
    list.innerHTML = '';
    
    const homeButton = document.createElement('div');
    homeButton.className = 'nav-item-container';
    homeButton.style.order = '-1';
    
    const homeLink = document.createElement('a');
    homeLink.href = "#";
    homeLink.className = 'nav-item';
    homeLink.innerHTML = '<i class="fas fa-home"></i> Home';
    
    homeLink.addEventListener('click', function(e) {
        e.preventDefault();
        window.location.hash = '';
        location.reload();
    });
    
    homeButton.appendChild(homeLink);
    nav.appendChild(homeButton);
    Object.keys(categories).forEach(categoryId => {
        const category = categories[categoryId];
        
        // Create navigation item
        const navContainer = document.createElement('div');
        navContainer.className = 'nav-item-container';
        
        const navLink = document.createElement('a');
        navLink.href = `#${category.slug}`;
        navLink.className = 'nav-item';
        if (category.subcategories && Object.keys(category.subcategories).length > 0) {
            navLink.classList.add('has-subcategories');
        }
        navLink.textContent = category.name;
        navLink.dataset.category = category.slug;
        
        // Set active class if this is the current category
        if (currentCategory === category.slug) {
            navLink.classList.add('active');
        }
        
        // Handle main category click
        navLink.addEventListener('click', (e) => {
            if (category.subcategories && Object.keys(category.subcategories).length > 0) {
                e.preventDefault();
                // Show subcategories display page
                showSubcategoriesPage(category);
            } else {
                // If no subcategories, navigate directly to category products
                e.preventDefault();
                document.querySelectorAll('.nav-item.active').forEach(item => item.classList.remove('active'));
                navLink.classList.add('active');
                currentCategory = category.slug;
                currentSubcategory = null;
                
                // Update the sidebar to show this category
                renderSingleCategoryInSidebar(category);
                
                loadProductsByCategory(category.slug);
            }
        });
                
        // Create subcategories if they exist
        if (category.subcategories && Object.keys(category.subcategories).length > 0) {
            const submenu = document.createElement('div');
            submenu.className = 'subcategories';
            
            Object.keys(category.subcategories).forEach(subcatId => {
                const subcategory = category.subcategories[subcatId];
                const subLink = document.createElement('a');
                subLink.href = `#${subcategory.slug}`;
                subLink.className = 'subcategory-item';
                subLink.textContent = subcategory.name;
                subLink.dataset.subcategory = subcategory.slug;
                
                // Set active class if this is the current subcategory
                if (currentSubcategory === subcategory.slug) {
                    subLink.classList.add('active');
                }
                
                // In the renderCategories function, find the subLink.addEventListener('click') section
                subLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation(); // Prevent event bubbling to parent elements
                    
                    document.querySelectorAll('.subcategory-item.active').forEach(item => item.classList.remove('active'));
                    subLink.classList.add('active');
                    currentCategory = category.slug;
                    currentSubcategory = subcategory.slug;
                    
                    // Update the sidebar to show this category and highlight the selected subcategory
                    renderSingleCategoryInSidebar(category);
                    
                    // Highlight the subcategory in the sidebar
                    setTimeout(() => {
                        const sidebarSubLink = document.querySelector(`.subcategory-link[data-subcategory="${subcategory.slug}"]`);
                        if (sidebarSubLink) {
                            sidebarSubLink.classList.add('active');
                        }
                    }, 0);
                    
                    // DON'T use window.location.hash - just load the products directly
                    loadProductsBySubcategory(category, subcategory);
                });
                
                submenu.appendChild(subLink);
            });
            
            navContainer.appendChild(navLink);
            navContainer.appendChild(submenu);
        } else {
            navContainer.appendChild(navLink);
        }
        
        nav.appendChild(navContainer);
    });
}
// Add this to handle browser back/forward buttons
window.addEventListener('popstate', function(event) {
    // Trigger your hashchange logic
    const hash = window.location.hash.substring(1);
    if (hash) {
        window.dispatchEvent(new HashChangeEvent('hashchange'));
    } else {
        // Show homepage
        document.getElementById('heroSection').classList.remove('hidden');
        document.getElementById('homepageContent').classList.remove('hidden');
        document.querySelector('.category-sidebar').classList.add('hidden');
        document.querySelector('.products-content').classList.add('hidden');
    }
});
// Add this to your DOMContentLoaded event listener
function loadWeeklyDiscounts() {
    return new Promise((resolve) => {
        const productsRef = database.ref('products');
        
        productsRef.once('value', (snapshot) => {
            const productsData = snapshot.val();
            if (productsData) {
                // Filter products with discounts
                const discountedProducts = [];
                
                Object.keys(productsData).forEach(productId => {
                    const product = productsData[productId];
                    if (product.discount && product.discount > 0) {
                        discountedProducts.push({...product, id: productId});
                    }
                });
                
                // Sort by discount percentage (highest first)
                discountedProducts.sort((a, b) => b.discount - a.discount);
                
                // Show only top 5 discounted products on homepage
                const topDiscounts = discountedProducts.slice(0, 5);
                renderDiscounts(topDiscounts);
                
                // Store all discounted products for the discounts page
                window.allDiscountedProducts = discountedProducts;
                resolve();
            } else {
                resolve();
            }
        });
    });
}
function adjustHeroAspectRatio() {
    const heroSection = document.getElementById('heroSection');
    const viewportWidth = window.innerWidth;
    
    // Make it more horizontal on wider screens
    if (viewportWidth > 992) {
        heroSection.style.height = '50vh';
    } else if (viewportWidth > 768) {
        heroSection.style.height = '55vh';
    } else {
        heroSection.style.height = '60vh';
    }
}
// Call on load and resize
window.addEventListener('load', adjustHeroAspectRatio);
window.addEventListener('resize', adjustHeroAspectRatio);
// Add smooth scrolling for the "Shop Now" button
document.querySelector('.btn-view-more')?.addEventListener('click', function(e) {
    e.preventDefault();
    document.querySelector('.weekly-discounts')?.scrollIntoView({ 
        behavior: 'smooth' 
    });
});
// Render discounts on homepage (FIXED)
function renderDiscounts(products) {
    const grid = document.getElementById('discountsGrid');
    grid.innerHTML = '';
    
    if (!products || products.length === 0) {
        grid.innerHTML = '<p class="no-discounts">No discounts available this week.</p>';
        return;
    }
    
    products.forEach(product => {
        const discountItem = document.createElement('div');
        discountItem.className = 'product-card';
        
        // Calculate original price based on discount percentage
        const originalPrice = product.price / (1 - product.discount / 100);
        
        // Check if product is already in cart
        const cartItem = cart.find(item => item.id === product.id);
        const inCart = cartItem ? true : false;
        
        const addToCartText = inCart ? 
            `<div class="quantity-controls">
                <button class="quantity-btn minus" data-id="${product.id}">-</button>
                <span class="quantity">${cartItem.quantity}</span>
                <button class="quantity-btn plus" data-id="${product.id}">+</button>
            </div>` :
            `<button class="add-to-cart-btn" data-id="${product.id}">
                <i class="fas fa-shopping-cart"></i> Add to Cart
            </button>`;
        
        discountItem.innerHTML = `
            <div class="product-badges">
                <div class="discount-badge">-${product.discount}%</div>
            </div>
            <div class="product-image">
                <img src="${product.imageUrl || 'https://via.placeholder.com/250x180?text=Product+Image'}" alt="${product.name}">
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                ${product.description ? `<div class="product-description">${product.description}</div>` : ''}
                <div class="product-price-container">
                    <div class="original-price">$${originalPrice.toFixed(2)}</div>
                    <div class="current-price">$${product.price.toFixed(2)}</div>
                </div>
                <div class="product-unit">/${product.unit || 'each'}</div>
                ${addToCartText}
            </div>
        `;
        
        grid.appendChild(discountItem);
    });
    
    // Add event listeners to add-to-cart buttons
    document.querySelectorAll('#discountsGrid .add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.dataset.id;
            const product = products.find(p => p.id === productId);
            if (product) {
                addToCart(productId, product);
                updateCartCount();
                showNotification(`${product.name} added to cart`);
                // Re-render discounts to update the button to quantity controls
                renderDiscounts(products);
            }
        });
    });
    
    // Add listeners for quantity controls
    document.querySelectorAll('#discountsGrid .quantity-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.dataset.id;
            const item = cart.find(i => i.id === productId);
            
            if (this.classList.contains('minus')) {
                if (item.quantity > 1) {
                    item.quantity--;
                } else {
                    removeFromCart(productId);
                }
            } else if (this.classList.contains('plus')) {
                item.quantity++;
            }
            
            localStorage.setItem('gurungbazaar-cart', JSON.stringify(cart));
            updateCartCount();
            // Re-render discounts to update the quantity display
            renderDiscounts(products);
        });
    });
}
// Update the renderNewArrivals function
// Update the renderNewArrivals function
function renderNewArrivals(products) {
    const grid = document.getElementById('newArrivalsGrid');
    grid.innerHTML = '';
    
    if (!products || products.length === 0) {
        grid.innerHTML = '<p class="no-products">No new products available.</p>';
        return;
    }
    
    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        
        // Add new badge for recently added products
        const newBadge = '<div class="new-badge">New</div>';
        
        // Check if product is already in cart
        const cartItem = cart.find(item => item.id === product.id);
        const inCart = cartItem ? true : false;
        
        const addToCartText = inCart ? 
            `<div class="quantity-controls">
                <button class="quantity-btn minus" data-id="${product.id}">-</button>
                <span class="quantity">${cartItem.quantity}</span>
                <button class="quantity-btn plus" data-id="${product.id}">+</button>
            </div>` :
            `<button class="add-to-cart-btn" data-id="${product.id}">
                <i class="fas fa-shopping-cart"></i> Add to Cart
            </button>`;
        
        card.innerHTML = `
            <div class="product-badges">
                ${newBadge}
            </div>
            <div class="product-image">
                <img src="${product.imageUrl || 'https://via.placeholder.com/250'}" alt="${product.name}">
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                ${product.description ? `<div class="product-description">${product.description}</div>` : ''}
                <div class="product-price-container">
                    <div class="current-price">$${product.price.toFixed(2)}</div>
                </div>
                <div class="product-unit">/${product.unit || 'each'}</div>
                ${addToCartText}
            </div>
        `;
        
        grid.appendChild(card);
    });
    
    // Add event listeners to add-to-cart buttons
    document.querySelectorAll('#newArrivalsGrid .add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.dataset.id;
            const product = products.find(p => p.id === productId);
            if (product) {
                addToCart(productId, product);
                updateCartCount();
                showNotification(`${product.name} added to cart`);
                // Re-render new arrivals to update the button to quantity controls
                renderNewArrivals(products);
            }
        });
    });
    
    // Add listeners for quantity controls
    document.querySelectorAll('#newArrivalsGrid .quantity-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.dataset.id;
            const item = cart.find(i => i.id === productId);
            
            if (this.classList.contains('minus')) {
                if (item.quantity > 1) {
                    item.quantity--;
                } else {
                    removeFromCart(productId);
                }
            } else if (this.classList.contains('plus')) {
                item.quantity++;
            }
            
            localStorage.setItem('gurungbazaar-cart', JSON.stringify(cart));
            updateCartCount();
            // Re-render new arrivals to update the quantity display
            renderNewArrivals(products);
        });
    });
}
document.addEventListener('DOMContentLoaded', function() {
    // Get cart elements
    const cartIcon = document.querySelector('.cart-icon');
    const cartSidebar = document.getElementById('cartSidebar');
    const cartOverlay = document.querySelector('.cart-overlay');
    const closeCartBtn = document.querySelector('.close-cart');
    const cartItemsContainer = document.querySelector('.cart-items');
    const cartTotalElement = document.querySelector('.total-amount');
    const checkoutBtn = document.querySelector('.checkout-btn');
    const nav = document.getElementById('categoryNav');
    if (nav) {
        // Create home button element
        const homeButton = document.createElement('div');
        homeButton.className = 'nav-item-container';
        homeButton.style.order = '-1'; // Place it before categories
        
        const homeLink = document.createElement('a');
        homeLink.href = "#";
        homeLink.className = 'nav-item';
        homeLink.innerHTML = '<i class="fas fa-home"></i> Home';
        
        homeLink.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.hash = '';
            location.reload();
        });
        
        homeButton.appendChild(homeLink);
        nav.prepend(homeButton); // Add to beginning of navigation
    }
    
    // Initialize cart
    updateCartUI();
    
    // Toggle cart sidebar
    cartIcon.addEventListener('click', function(e) {
        e.preventDefault();
        cartSidebar.classList.add('active');
        cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scrolling when cart is open
    });
    
    // Close cart sidebar
    closeCartBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);
    
    // Close cart function
    function closeCart() {
        cartSidebar.classList.remove('active');
        cartOverlay.classList.remove('active');
        document.body.style.overflow = ''; // Re-enable scrolling
    }
    
    // Checkout button
    checkoutBtn.addEventListener('click', function() {
        if (cart.length > 0) {
            alert('Proceeding to checkout with ' + cart.reduce((total, item) => total + item.quantity, 0) + ' items.');
            // Here you would typically redirect to a checkout page
        } else {
            alert('Your cart is empty. Add some products first!');
        }
    });
    
    // Update cart UI
    function updateCartUI() {
        // Update cart count
        updateCartCount();
        
        // Update cart items
        renderCartItems();
        
        // Update cart total
        updateCartTotal();
    }
    
    // Render cart items
    function renderCartItems() {
        cartItemsContainer.innerHTML = '';
        
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart-message">
                    <i class="fas fa-shopping-cart"></i>
                    <p>Your cart is empty</p>
                    <a href="#" class="continue-shopping" onclick="closeCart()">Continue Shopping</a>
                </div>
            `;
            return;
        }
        
        cart.forEach(item => {
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <img src="${item.image || 'https://via.placeholder.com/80'}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                    <div class="cart-item-unit">/${item.unit || 'each'}</div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn minus" data-id="${item.id}">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn plus" data-id="${item.id}">+</button>
                    </div>
                    <div class="remove-item" data-id="${item.id}">
                        <i class="fas fa-trash"></i> Remove
                    </div>
                </div>
            `;
            cartItemsContainer.appendChild(cartItem);
        });
        
        // Add event listeners to quantity buttons
        document.querySelectorAll('.cart-item-quantity .quantity-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const productId = this.dataset.id;
                const item = cart.find(i => i.id === productId);
                
                if (this.classList.contains('minus')) {
                    if (item.quantity > 1) {
                        item.quantity--;
                    } else {
                        removeFromCart(productId);
                    }
                } else if (this.classList.contains('plus')) {
                    item.quantity++;
                }
                
                localStorage.setItem('gurungbazaar-cart', JSON.stringify(cart));
                updateCartUI();
            });
        });
        
        // Add event listeners to remove buttons
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', function() {
                const productId = this.dataset.id;
                removeFromCart(productId);
                localStorage.setItem('gurungbazaar-cart', JSON.stringify(cart));
                updateCartUI();
                showNotification('Item removed from cart');
            });
        });
    }
    
    // Update cart total
    function updateCartTotal() {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotalElement.textContent = `$${total.toFixed(2)}`;
    }
});
// Load new arrivals
function loadNewArrivals() {
    const productsRef = database.ref('products');
    
    productsRef.once('value', (snapshot) => {
        const productsData = snapshot.val();
        if (productsData) {
            // Convert to array and add id
            const productsArray = [];
            Object.keys(productsData).forEach(productId => {
                productsArray.push({...productsData[productId], id: productId});
            });
            
            // Sort by date added (assuming you have a timestamp field)
            // If no timestamp, we'll use the order in Firebase (newest first)
            productsArray.sort((a, b) => {
                // This is a simplified approach - you might want to add a timestamp field to your products
                return b.id.localeCompare(a.id); // Using ID as a proxy for newness
            });
            
            // Get the 10 newest products
            const newArrivals = productsArray.slice(0, 10);
            renderNewArrivals(newArrivals);
        }
    });
}
function setupCategoryNavigation() {
    // Update all subcategory links to hide discount page when clicked
    document.addEventListener('click', function(e) {
        const subcategoryLink = e.target.closest('.subcategory-item, .subcategory-link');
        if (subcategoryLink && !subcategoryLink.closest('#discountsCategoryList')) {
            // This is a subcategory link in the main navigation, not in discounts page
            const discountsPage = document.getElementById('discountsPage');
            if (discountsPage && discountsPage.classList.contains('active')) {
                discountsPage.classList.remove('active');
            }
        }
    });
}
// Also update the CSS to remove top spacing for discounts page
const style = document.createElement('style');
style.textContent = `
    .discounts-page .container {
        margin-top: 0 !important;
        padding-top: 0 !important;
    }
    .discounts-page .products-content {
        margin-top: 0 !important;
    }
    .discounts-page .product-list-header {
        margin-top: 0 !important;
        padding-top: 10px !important;
    }
`;
document.head.appendChild(style);
// Handle discounts page view
function setupDiscountsPage() {
    // Handle "View All" click
    document.querySelector('.weekly-discounts .view-all').addEventListener('click', function(e) {
        e.preventDefault();
        
        // Hide homepage content
        document.getElementById('homepageContent').classList.add('hidden');
        document.getElementById('heroSection').classList.add('hidden');
        
        // Show discounts page
        showDiscountsPage();
    });
    
    // Handle back navigation from discounts page
    window.addEventListener('hashchange', function() {
        if (window.location.hash === '#discounts') {
            showDiscountsPage();
        } else if (!window.location.hash || window.location.hash === '#') {
            // Show homepage if back to root
            document.getElementById('homepageContent').classList.remove('hidden');
            document.getElementById('heroSection').classList.remove('hidden');
            document.getElementById('discountsPage')?.classList.remove('active');
        }
    });
}
// Render products on discounts page
// Render products on discounts page with pagination
function renderDiscountsPageProducts(products) {
    const grid = document.getElementById('discountsProductsGrid');
    const pagination = document.getElementById('discountsPagination');
    const pageInfo = document.getElementById('pageInfo');
    
    if (!grid) return;
    
    // Show the header first
    document.querySelector('.product-list-header h1').style.display = 'block';
    
    // Calculate pagination
    const itemsPerPage = 20;
    const totalItems = products.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    
    // Show/hide pagination based on number of pages
    if (totalPages > 1) {
        pagination.style.display = 'flex';
        pageInfo.textContent = `Page ${window.currentDiscountPage} of ${totalPages}`;
        
        // Enable/disable navigation buttons
        document.getElementById('prevPageBtn').disabled = window.currentDiscountPage === 1;
        document.getElementById('nextPageBtn').disabled = window.currentDiscountPage === totalPages;
    } else {
        pagination.style.display = 'none';
    }
    
    // Get current page items
    const startIndex = (window.currentDiscountPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
    const currentPageProducts = products.slice(startIndex, endIndex);
    
    // Convert array to object format for renderProducts function
    const productsObj = {};
    currentPageProducts.forEach(product => {
        productsObj[product.id] = product;
    });
    
    renderProducts(productsObj, 'discountsProductsGrid');
}
// Load subcategories for discounts page
function loadDiscountSubcategories(category, parentItem) {
    if (!category.subcategories || Object.keys(category.subcategories).length === 0) return;
    
    const sublist = document.createElement('ul');
    sublist.className = 'subcategory-list';
    sublist.style.display = 'block';
    
    Object.keys(category.subcategories).forEach(subcatId => {
        const subcategory = category.subcategories[subcatId];
        const subitem = document.createElement('li');
        subitem.className = 'subcategory-item';
        
        const sublink = document.createElement('a');
        sublink.href = `#${subcategory.slug}`;
        sublink.className = 'subcategory-link';
        sublink.textContent = subcategory.name;
        sublink.dataset.subcategory = subcategory.slug;
        
        sublink.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.hash = subcategory.slug;
        });
        
        subitem.appendChild(sublink);
        sublist.appendChild(subitem);
    });
    
    parentItem.appendChild(sublist);
    
    // Update the expand icon
    const icon = parentItem.querySelector('.expand-icon');
    if (icon) {
        icon.className = 'fas fa-chevron-up expand-icon';
    }
}
// Load categories for discounts page sidebar
function loadDiscountsCategories() {
    const categoriesRef = database.ref('categories');
    
    categoriesRef.once('value', (snapshot) => {
        const categoriesData = snapshot.val();
        if (categoriesData) {
            const list = document.getElementById('discountsCategoryList');
            list.innerHTML = '';
            
            Object.keys(categoriesData).forEach(categoryId => {
                const category = categoriesData[categoryId];
                const listItem = document.createElement('li');
                listItem.className = 'category-item';
                
                const listLink = document.createElement('a');
                listLink.href = `#${category.slug}`;
                listLink.className = 'category-link';
                listLink.textContent = category.name;
                listLink.dataset.category = category.slug;
                
                // Add proper click handler for category navigation
                listLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    
                    // Check if category has subcategories
                    if (category.subcategories && Object.keys(category.subcategories).length > 0) {
                        // Show subcategories page instead of going to first subcategory
                        showSubcategoriesPage(category);
                    } else {
                        // Close the discounts page and navigate to the category
                        document.getElementById('discountsPage')?.classList.remove('active');
                        window.location.hash = category.slug;
                        
                        // Update the sidebar to show this category
                        renderSingleCategoryInSidebar(category);
                        
                        // Load products for this category
                        loadProductsByCategory(category.slug);
                    }
                });
                
                listItem.appendChild(listLink);
                
                // Add subcategories if they exist
                if (category.subcategories && Object.keys(category.subcategories).length > 0) {
                    const sublist = document.createElement('ul');
                    sublist.className = 'subcategory-list';
                    
                    Object.keys(category.subcategories).forEach(subcatId => {
                        const subcategory = category.subcategories[subcatId];
                        const subitem = document.createElement('li');
                        subitem.className = 'subcategory-item';
                        
                        const sublink = document.createElement('a');
                        sublink.href = `#${subcategory.slug}`;
                        sublink.className = 'subcategory-link';
                        sublink.textContent = subcategory.name;
                        sublink.dataset.subcategory = subcategory.slug;
                        
                        // Add proper click handler for subcategory navigation
                        sublink.addEventListener('click', (e) => {
                            e.preventDefault();
                            // Close the discounts page and navigate to the subcategory
                            document.getElementById('discountsPage')?.classList.remove('active');
                            window.location.hash = subcategory.slug;
                            
                            // Update the sidebar to show this category and subcategory
                            renderSingleCategoryInSidebar(category);
                            
                            // Load products for this subcategory
                            loadProductsBySubcategory(category, subcategory);
                        });
                        
                        subitem.appendChild(sublink);
                        sublist.appendChild(subitem);
                    });
                    
                    listItem.appendChild(sublist);
                }
                
                list.appendChild(listItem);
            });
        }
    });
}
// Initialize scrolling for new arrivals
function initNewArrivalsScrolling() {
    const scrollLeftBtn = document.getElementById('scrollLeft');
    const scrollRightBtn = document.getElementById('scrollRight');
    const grid = document.getElementById('newArrivalsGrid');
    
    if (!scrollLeftBtn || !scrollRightBtn || !grid) return;
    
    scrollLeftBtn.addEventListener('click', () => {
        grid.scrollBy({ left: -250, behavior: 'smooth' });
    });
    
    scrollRightBtn.addEventListener('click', () => {
        grid.scrollBy({ left: 250, behavior: 'smooth' });
    });
}

function loadCategorySections() {
    const categoriesRef = database.ref('categories');
    
    categoriesRef.once('value', (snapshot) => {
        const categoriesData = snapshot.val();
        if (categoriesData) {
            const categoryKeys = Object.keys(categoriesData);
            if (categoryKeys.length > 0) {
                // Get only the 1st category
                const firstCategoryKey = categoryKeys[3];
                const firstCategory = {};
                firstCategory[firstCategoryKey] = categoriesData[firstCategoryKey];
                // Render only 1st category section
                renderCategorySections(firstCategory);
            }
        }
    });
}

function renderCategorySections(categories) {
    const container = document.getElementById('categorySections');
    container.innerHTML = '';
    
    Object.keys(categories).forEach(categoryId => {
        const category = categories[categoryId];
        
        const section = document.createElement('div');
        section.className = 'category-section';
        
        section.innerHTML = `
            <div class="category-header">
                <h3>${category.name}</h3>
                <a href="#${category.slug}" class="view-all" data-category='${JSON.stringify(category)}'>View All</a>
            </div>
            <div class="products-grid" id="products-${category.slug}">
                <!-- Products will be loaded here -->
            </div>
        `;
        
        container.appendChild(section);
        
        // Load products for this category
        loadProductsForCategorySection(category);
        
        // Add click event to view all link
        section.querySelector('.view-all').addEventListener('click', (e) => {
            e.preventDefault();
            const categoryData = JSON.parse(e.target.dataset.category);
            
            // Check if category has subcategories
            if (categoryData.subcategories && Object.keys(categoryData.subcategories).length > 0) {
                // Show subcategories page
                showSubcategoriesPage(categoryData);
            } else {
                // Navigate directly to category
                window.location.hash = categoryData.slug;
            }
        });
    });
}
function navigateToCategoryWithFirstSubcategory(category) {
    // Hide homepage content
    document.getElementById('heroSection').classList.add('hidden');
    document.getElementById('homepageContent').classList.add('hidden');
    
    // Set current category
    currentCategory = category.slug;
    
    // Check if category has subcategories
    if (category.subcategories && Object.keys(category.subcategories).length > 0) {
        // Get the first subcategory
        const firstSubcategoryKey = Object.keys(category.subcategories)[0];
        const firstSubcategory = category.subcategories[firstSubcategoryKey];
        
        // Set current subcategory
        currentSubcategory = firstSubcategory.slug;
        
        // Update URL hash
        window.location.hash = firstSubcategory.slug;
        
        // Update the sidebar to show this category with subcategories
        renderSingleCategoryInSidebar(category);
        
        // Load products for this subcategory
        loadProductsBySubcategory(category, firstSubcategory);
        
        // Highlight the active subcategory in the sidebar
        setTimeout(() => {
            const subLink = document.querySelector(`.subcategory-link[data-subcategory="${firstSubcategory.slug}"]`);
            if (subLink) {
                subLink.classList.add('active');
            }
        }, 0);
        
        // Highlight in top nav
        highlightTopNavCategory(category.slug, firstSubcategory.slug);
    } else {
        // If no subcategories, just navigate to the category
        window.location.hash = category.slug;
        loadProductsByCategory(category.slug);
        
        // Highlight in top nav
        highlightTopNavCategory(category.slug);
    }
}

function loadProductsForCategorySection(category) {
    const productsRef = database.ref('products');
    
    productsRef.once('value', (snapshot) => {
        const productsData = snapshot.val();
        if (productsData) {
            const filteredProducts = [];
            
            Object.keys(productsData).forEach(productId => {
                const product = productsData[productId];
                if (product.category && product.category.toLowerCase() === category.name.toLowerCase()) {
                    filteredProducts.push({...product, id: productId});
                }
            });
            
            // Show only 6 products per category in the section
            const limitedProducts = filteredProducts.slice(0, 6);
            renderCategoryProducts(limitedProducts, category.slug);
        }
    });
}
// Update the renderCategoryProducts function to fix subcategory navigation
function renderCategoryProducts(products, categorySlug) {
    const grid = document.getElementById(`products-${categorySlug}`);
    grid.innerHTML = '';
    
    if (!products || products.length === 0) {
        grid.innerHTML = '<p>No products found in this category.</p>';
        return;
    }
    
    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        
        // Calculate original price if there's a discount
        let originalPrice = '';
        let discountBadge = '';
        if (product.discount && product.discount > 0) {
            const originalPriceValue = product.price / (1 - product.discount / 100);
            originalPrice = `<div class="original-price">$${originalPriceValue.toFixed(2)}</div>`;
            discountBadge = `<div class="discount-badge">-${product.discount}%</div>`;
        }
        
        // Check if product is already in cart
        const cartItem = cart.find(item => item.id === product.id);
        const inCart = cartItem ? true : false;
        
        const addToCartText = inCart ? 
            `<div class="quantity-controls">
                <button class="quantity-btn minus" data-id="${product.id}">-</button>
                <span class="quantity">${cartItem.quantity}</span>
                <button class="quantity-btn plus" data-id="${product.id}">+</button>
            </div>` :
            `<button class="add-to-cart-btn" data-id="${product.id}">
                <i class="fas fa-shopping-cart"></i> Add to Cart
            </button>`;
        
        card.innerHTML = `
            <div class="product-badges">
                ${discountBadge}
            </div>
            <div class="product-image">
                <img src="${product.imageUrl || 'https://via.placeholder.com/250'}" alt="${product.name}">
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                ${product.description ? `<div class="product-description">${product.description}</div>` : ''}
                <div class="product-price-container">
                    ${originalPrice}
                    <div class="current-price">$${product.price.toFixed(2)}</div>
                </div>
                <div class="product-unit">/${product.unit || 'each'}</div>
                ${addToCartText}
            </div>
        `;
        
        // Add click event to the entire card to navigate to subcategory
        card.addEventListener('click', (e) => {
            // Don't trigger if clicking on buttons or links
            if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
                return;
            }
            
            // Get the category data to find subcategories
            const categoriesRef = database.ref('categories');
            categoriesRef.once('value', (snapshot) => {
                const categoriesData = snapshot.val();
                if (categoriesData) {
                    Object.keys(categoriesData).forEach(categoryId => {
                        const category = categoriesData[categoryId];
                        if (category.name.toLowerCase() === product.category.toLowerCase()) {
                            // If category has subcategories, navigate to the first one
                            if (category.subcategories && Object.keys(category.subcategories).length > 0) {
                                const firstSubcategoryKey = Object.keys(category.subcategories)[0];
                                const firstSubcategory = category.subcategories[firstSubcategoryKey];
                                window.location.hash = firstSubcategory.slug;
                            } else {
                                // If no subcategories, navigate to the category
                                window.location.hash = category.slug;
                            }
                        }
                    });
                }
            });
        });
        
        grid.appendChild(card);
    });
    
    // Add event listeners to add-to-cart buttons
    document.querySelectorAll(`#products-${categorySlug} .add-to-cart-btn`).forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation(); // Prevent card click event
            const productId = this.dataset.id;
            const product = products.find(p => p.id === productId);
            if (product) {
                addToCart(productId, product);
                updateCartCount();
                // Re-render this category section to update the button to quantity controls
                renderCategoryProducts(products, categorySlug);
            }
        });
    });
    
    // Add listeners for quantity controls
    document.querySelectorAll(`#products-${categorySlug} .quantity-btn`).forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation(); // Prevent card click event
            const productId = this.dataset.id;
            const item = cart.find(i => i.id === productId);
            
            if (this.classList.contains('minus')) {
                if (item.quantity > 1) {
                    item.quantity--;
                } else {
                    removeFromCart(productId);
                }
            } else if (this.classList.contains('plus')) {
                item.quantity++;
            }
            
            localStorage.setItem('gurungbazaar-cart', JSON.stringify(cart));
            updateCartCount();
            // Re-render this category section to update the quantity display
            renderCategoryProducts(products, categorySlug);
        });
    });
}
// Load subcategories for sidebar
function loadSubcategories(category, parentItem) {
    if (!category.subcategories || Object.keys(category.subcategories).length === 0) return;
    
    // Remove existing sublist if it exists
    const existingSublist = parentItem.querySelector('.subcategory-list');
    if (existingSublist) {
        existingSublist.remove();
    }
    
    const sublist = document.createElement('ul');
    sublist.className = 'subcategory-list';
    sublist.style.display = 'block';
    
    Object.keys(category.subcategories).forEach(subcatId => {
        const subcategory = category.subcategories[subcatId];
        const subitem = document.createElement('li');
        subitem.className = 'subcategory-item';
        
        const sublink = document.createElement('a');
        sublink.href = `#${subcategory.slug}`;
        sublink.className = 'subcategory-link';
        sublink.textContent = subcategory.name;
        sublink.dataset.subcategory = subcategory.slug;
        
        // Set active class if this is the current subcategory
        if (currentSubcategory === subcategory.slug) {
            sublink.classList.add('active');
        }
        
        sublink.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all subcategory links
            document.querySelectorAll('.subcategory-link').forEach(link => {
                link.classList.remove('active');
            });
            
            sublink.classList.add('active');
            
            currentCategory = category.slug;
            currentSubcategory = subcategory.slug;
            loadProductsBySubcategory(category, subcategory);
        });
        
        subitem.appendChild(sublink);
        sublist.appendChild(subitem);
    });
    
    parentItem.appendChild(sublist);
}
// Render products with professional styling
function renderProducts(products, targetGridId = 'productsGrid') {
    const grid = document.getElementById(targetGridId);
    if (!grid) return;
    
    grid.innerHTML = '';
    
    if (!products || Object.keys(products).length === 0) {
        grid.innerHTML = `
            <div class="no-products-message">
                <i class="fas fa-box-open"></i>
                <p>No products found in this category.</p>
            </div>
        `;
        return;
    }
            
    const sortedProductIds = Object.keys(products).sort((a, b) => {
        return products[a].name.localeCompare(products[b].name);
    });
            
            sortedProductIds.forEach(productId => {
                const product = products[productId];
                const card = document.createElement('div');
                card.className = 'product-card';
                
                const cartItem = cart.find(item => item.id === productId);
                const inCart = cartItem ? true : false;
                
                // Calculate discount information
                let discountBadge = '';
                let originalPrice = '';
                let savings = '';
                
                if (product.discount && product.discount > 0) {
                    const originalPriceValue = product.price / (1 - product.discount / 100);
                    discountBadge = `<div class="discount-badge">-${product.discount}%</div>`;
                    originalPrice = `<div class="original-price">$${originalPriceValue.toFixed(2)}</div>`;
                    savings = `<span class="savings">Save $${(originalPriceValue - product.price).toFixed(2)}</span>`;
                }
                
                const addToCartText = inCart ? 
                    `<div class="quantity-controls">
                        <button class="quantity-btn minus" data-id="${productId}">-</button>
                        <span class="quantity">${cartItem.quantity}</span>
                        <button class="quantity-btn plus" data-id="${productId}">+</button>
                    </div>` :
                    `<button class="add-to-cart-btn" data-id="${productId}">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>`;
                    
                const stockInfo = product.stock && product.stock < 10 ? 
                    `<div class="stock-info ${product.stock < 5 ? 'low-stock' : ''}" style="float: right; margin-left: 10px; display: inline-block !important;">
                        <i class="fas fa-exclamation-circle"></i> Only ${product.stock} left
                    </div>` : '';
                    
                // Product card HTML with description added
                card.innerHTML = `
                    <div class="product-image-container">
                        <div class="product-badges">
                            ${discountBadge}
                        </div>
                        <img src="${product.imageUrl || 'https://via.placeholder.com/250'}" alt="${product.name}" class="product-image">
                        <div class="product-actions">
                            ${addToCartText}
                        </div>
                    </div>
                    <div class="product-info">
                        <div style="width: 100%; display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                            <h3 class="product-name" style="margin: 0; display: inline-block;">${product.name}</h3>
                            ${stockInfo}
                        </div>
                        ${product.description ? `<div class="product-description">${product.description}</div>` : ''}
                        <div class="product-price-container">
                            <div class="current-price">$${product.price.toFixed(2)}</div>
                            ${originalPrice}
                        </div>
                        <div class="product-unit-container" style="margin-bottom: ${stockInfo ? '8px' : '0'}">
                            <span class="product-unit" style="font-size: 1.1em;">${product.unit || 'each'}</span>
                            ${savings}
                        </div>
                    </div>
                `;
                grid.appendChild(card);
            });
            
            // Rest of the function remains the same...
            // Add event listeners to add-to-cart buttons
            document.querySelectorAll(`#${targetGridId} .add-to-cart-btn`).forEach(btn => {
                btn.addEventListener('click', function() {
                    const productId = this.dataset.id;
                    const product = products[productId];
                    if (product) {
                        addToCart(productId, product);
                        updateCartCount();
                        renderProducts(products, targetGridId); // Refresh the display
                    }
                });
            });
            
            // Add listeners for quantity controls
            document.querySelectorAll(`#${targetGridId} .quantity-btn`).forEach(btn => {
                btn.addEventListener('click', function() {
                    const productId = this.dataset.id;
                    const item = cart.find(i => i.id === productId);
                    
                    if (this.classList.contains('minus')) {
                        if (item.quantity > 1) {
                            item.quantity--;
                        } else {
                            removeFromCart(productId);
                        }
                    } else if (this.classList.contains('plus')) {
                        item.quantity++;
                    }
                    
                    localStorage.setItem('gurungbazaar-cart', JSON.stringify(cart));
                    updateCartCount();
                    renderProducts(products, targetGridId); // Refresh the display
                });
            });
        }
// Update the renderSingleCategoryInSidebar function
function renderSingleCategoryInSidebar(category) {
    const list = document.getElementById('categoryList');
    list.innerHTML = '';
    
    // Only show the category in sidebar if it has subcategories
    if (category.subcategories && Object.keys(category.subcategories).length > 0) {
        const listItem = document.createElement('li');
        listItem.className = 'category-item active';
        
        const listLink = document.createElement('a');
        listLink.href = `#${category.slug}`;
        listLink.className = 'category-link active';
        listLink.textContent = category.name;
        listLink.dataset.category = category.slug;
        
        listLink.addEventListener('click', (e) => {
            e.preventDefault();
            currentCategory = category.slug;
            currentSubcategory = null;
            loadProductsByCategory(category.slug);
        });
        
        listItem.appendChild(listLink);
        
        // Add subcategories if they exist
        const sublist = document.createElement('ul');
        sublist.className = 'subcategory-list';
        
        Object.keys(category.subcategories).forEach(subcatId => {
            const subcategory = category.subcategories[subcatId];
            const subitem = document.createElement('li');
            subitem.className = 'subcategory-item';
            
            const sublink = document.createElement('a');
            sublink.href = `#${subcategory.slug}`;
            sublink.className = 'subcategory-link';
            sublink.textContent = subcategory.name;
            sublink.dataset.subcategory = subcategory.slug;
            
            // Set active class if this is the current subcategory
            if (currentSubcategory === subcategory.slug) {
                sublink.classList.add('active');
            }
            
            sublink.addEventListener('click', (e) => {
                e.preventDefault();
                
                // Remove active class from all subcategory links
                document.querySelectorAll('.subcategory-link').forEach(link => {
                    link.classList.remove('active');
                });
                
                sublink.classList.add('active');
                
                currentCategory = category.slug;
                currentSubcategory = subcategory.slug;
                loadProductsBySubcategory(category, subcategory);
            });
            
            subitem.appendChild(sublink);
            sublist.appendChild(subitem);
        });
        
        listItem.appendChild(sublist);
        list.appendChild(listItem);
    }
    // If category doesn't have subcategories, don't show anything in the sidebar
    // The products will still be displayed in the main content area
}
function showAllCategoriesInSidebar() {
    const list = document.getElementById('categoryList');
    list.innerHTML = '';
    
    // Load all categories but keep them hidden by default
    const categoriesRef = database.ref('categories');
    categoriesRef.once('value', (snapshot) => {
        const categoriesData = snapshot.val();
        if (categoriesData) {
            Object.keys(categoriesData).forEach(categoryId => {
                const category = categoriesData[categoryId];
                const listItem = document.createElement('li');
                listItem.className = 'category-item';
                
                const listLink = document.createElement('a');
                listLink.href = `#${category.slug}`;
                listLink.className = 'category-link';
                if (category.subcategories && Object.keys(category.subcategories).length > 0) {
                    listLink.classList.add('has-children');
                }
                listLink.textContent = category.name;
                listLink.dataset.category = category.slug;
                
                listLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    loadProductsByCategory(category.slug);
                });
                
                listItem.appendChild(listLink);
                list.appendChild(listItem);
            });
        }
    });
}
// Update the showDiscountsPage function to fix the home link
function showDiscountsPage() {
    // Create discounts page if it doesn't exist
    if (!document.getElementById('discountsPage')) {
        const discountsPage = document.createElement('div');
        discountsPage.id = 'discountsPage';
        discountsPage.className = 'discounts-page';
        discountsPage.style.marginTop = '0'; // Remove top margin
        discountsPage.innerHTML = `
            <div class="container" style="margin-top: 0; padding-top: 0;"> <!-- Remove top spacing -->
                <div class="category-layout">
                    <div class="category-sidebar active">
                        <div class="category-header">
                            <h3>Categories</h3>
                        </div>
                        <ul class="category-list" id="discountsCategoryList">
                            <!-- Will be populated -->
                        </ul>
                    </div>
                    <div class="products-content" style="margin-top: 0;"> <!-- Remove top margin -->
                        <!-- Moved the header above breadcrumb -->
                        <div class="product-list-header" style="margin-top: 0;"> <!-- Remove top margin -->
                            <h1>All Discounted Products</h1>
                        </div>
                        <div class="breadcrumb" id="discountsBreadcrumb">
                            <a href="#">Home</a>
                            <span>›</span>
                            <span>All Discounts</span>
                        </div>
                        <div class="products-grid" id="discountsProductsGrid">
                            <!-- Discounted products will be loaded here -->
                        </div>
                        <div class="pagination-controls" id="discountsPagination" style="display: none;">
                            <button id="prevPageBtn" class="pagination-btn">
                                <i class="fas fa-chevron-left"></i> Previous
                            </button>
                            <span id="pageInfo">Page 1 of 1</span>
                            <button id="nextPageBtn" class="pagination-btn">
                                Next <i class="fas fa-chevron-right"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.querySelector('main').appendChild(discountsPage);
        
        // FIX: Use the same navigation pattern as subcategories page
        discountsPage.querySelector('.breadcrumb a').addEventListener('click', (e) => {
            e.preventDefault();
            window.location.hash = '';
            location.reload();
        });
        
        // Add pagination event listeners
        document.getElementById('prevPageBtn')?.addEventListener('click', () => {
            if (window.currentDiscountPage > 1) {
                window.currentDiscountPage--;
                renderDiscountsPageProducts(window.allDiscountedProducts);
            }
        });
        
        document.getElementById('nextPageBtn')?.addEventListener('click', () => {
            const totalPages = Math.ceil(window.allDiscountedProducts.length / 20);
            if (window.currentDiscountPage < totalPages) {
                window.currentDiscountPage++;
                renderDiscountsPageProducts(window.allDiscountedProducts);
            }
        });
    }
    
    // Show discounts page
    document.getElementById('discountsPage').classList.add('active');
    
    // Initialize pagination
    window.currentDiscountPage = 1;
    
    // Load all discounted products
    if (window.allDiscountedProducts) {
        renderDiscountsPageProducts(window.allDiscountedProducts);
    } else {
        // If not already loaded, load them
        loadWeeklyDiscounts().then(() => {
            renderDiscountsPageProducts(window.allDiscountedProducts);
        });
    }
    
    // Load categories for sidebar (MODIFIED: No subcategories)
    loadDiscountsCategories();
}

// Update the loadProductsBySubcategory function
function loadProductsBySubcategory(category, subcategory) {
    // Hide ALL other pages first
    document.getElementById('heroSection')?.classList.add('hidden');
    document.getElementById('homepageContent')?.classList.add('hidden');
    document.getElementById('subcategoriesDisplayPage')?.classList.add('hidden');
    document.getElementById('discountsPage')?.classList.remove('active');
    
    // Show sidebar and products content
    document.querySelector('.category-sidebar')?.classList.remove('hidden');
    document.querySelector('.products-content')?.classList.remove('hidden');
    
    const productsRef = database.ref('products');
    
    productsRef.on('value', (snapshot) => {
        const productsData = snapshot.val();
        if (productsData) {
            const filteredProducts = {};
            
            Object.keys(productsData).forEach(productId => {
                const product = productsData[productId];
                // Check both category and subcategory
                const categoryMatch = product.category && 
                    product.category.toLowerCase() === category.name.toLowerCase();
                const subcategoryMatch = product.subcategory && 
                    product.subcategory.toLowerCase() === subcategory.name.toLowerCase();
                
                if (categoryMatch && subcategoryMatch) {
                    filteredProducts[productId] = product;
                }
            });
            
            // Reset to first page when loading new category
            currentPage = 1;
            
            // Use the new pagination function
            renderProductsWithPagination(filteredProducts);
            
            // Update breadcrumb and title
            const breadcrumb = document.getElementById('breadcrumb');
            const title = document.getElementById('categoryTitle');
            
            breadcrumb.innerHTML = `
                <a href="#" class="breadcrumb-home">Home</a>
                <span>›</span>
                <a href="#" class="breadcrumb-category" data-category="${category.slug}">${category.name}</a>
                <span>›</span>
                <span>${subcategory.name}</span>
            `;
            
            title.textContent = subcategory.name;
            
            // Add event listeners to breadcrumb
            breadcrumb.querySelector('.breadcrumb-home').addEventListener('click', (e) => {
                e.preventDefault();
                window.location.hash = '';
                location.reload();
            });
            
            // Add event listener to category link in breadcrumb
            breadcrumb.querySelector('.breadcrumb-category').addEventListener('click', (e) => {
                e.preventDefault();
                // Just show the subcategories page again
                showSubcategoriesPage(category);
            });
            
            // Set current category/subcategory
            currentCategory = category.slug;
            currentSubcategory = subcategory.slug;
            
            // Update the sidebar to show only this category with subcategories
            renderSingleCategoryInSidebar(category);
            
            // Highlight the active subcategory in the sidebar
            document.querySelectorAll('.subcategory-link').forEach(link => {
                link.classList.remove('active');
                if (link.dataset.subcategory === subcategory.slug) {
                    link.classList.add('active');
                }
            });
        }
    });
}

// Update the loadProductsByCategory function
function loadProductsByCategory(categorySlug) {
    // Hide ALL other pages
    document.getElementById('heroSection').classList.add('hidden');
    document.getElementById('homepageContent').classList.add('hidden');
    document.getElementById('subcategoriesDisplayPage')?.classList.add('hidden');
    document.getElementById('discountsPage')?.classList.remove('active');
    
    // First, get the category data
    const categoriesRef = database.ref('categories');
    
    categoriesRef.once('value', (snapshot) => {
        const categoriesData = snapshot.val();
        let category = null;
        
        // Find the category by slug
        Object.keys(categoriesData).forEach(categoryId => {
            const cat = categoriesData[categoryId];
            if (cat.slug === categorySlug) {
                category = cat;
            }
        });
        
        if (!category) {
            console.error('Category not found:', categorySlug);
            return;
        }
        
        // Now load products for this category
        const productsRef = database.ref('products');
        
        productsRef.on('value', (snapshot) => {
            const productsData = snapshot.val();
            if (productsData) {
                const filteredProducts = {};
                
                Object.keys(productsData).forEach(productId => {
                    const product = productsData[productId];
                    if (product.category && product.category.toLowerCase() === category.name.toLowerCase()) {
                        filteredProducts[productId] = product;
                    }
                });
                
                // Show sidebar and products content
                document.querySelector('.category-sidebar')?.classList.remove('hidden');
                document.querySelector('.products-content')?.classList.remove('hidden');
                
                // Reset to first page when loading new category
                currentPage = 1;
                
                // Use the new pagination function
                renderProductsWithPagination(filteredProducts);
                
                // Update breadcrumb and title
                const breadcrumb = document.getElementById('breadcrumb');
                const title = document.getElementById('categoryTitle');
                
                breadcrumb.innerHTML = `
                    <a href="#">Home</a>
                    <span>›</span>
                    <span>${category.name}</span>
                `;
                
                title.textContent = category.name;
                
                // Add event listener to breadcrumb
                breadcrumb.querySelector('a').addEventListener('click', (e) => {
                    e.preventDefault();
                    window.location.hash = '';
                    location.reload();
                });
                
                // Set current category/subcategory
                currentCategory = category.slug;
                currentSubcategory = null;
                
                // Update the sidebar to show this category
                renderSingleCategoryInSidebar(category);
                
                // Highlight in top nav
                highlightTopNavCategory(category.slug);
            }
        });
    });
}


function loadProductsForCategory(categorySlug) {
    const productsRef = database.ref('products');
    
    productsRef.on('value', (snapshot) => {
        const productsData = snapshot.val();
        if (productsData) {
            const filteredProducts = {};
            
            Object.keys(productsData).forEach(productId => {
                const product = productsData[productId];
                if (product.category && product.category.toLowerCase() === categorySlug.toLowerCase()) {
                    filteredProducts[productId] = product;
                }
            });
            
            // Use the new pagination function
            renderProductsWithPagination(filteredProducts);
        }
    });
}
function highlightTopNavCategory(categorySlug, subcategorySlug = null) {
    // Remove all active classes first
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelectorAll('.subcategory-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Find and highlight the category
    const categoryLink = document.querySelector(`.nav-item[data-category="${categorySlug}"]`);
    if (categoryLink) {
        categoryLink.classList.add('active');
        
        // If there's a subcategory to highlight
        if (subcategorySlug) {
            const subcategoryLink = document.querySelector(`.subcategory-item[data-subcategory="${subcategorySlug}"]`);
            if (subcategoryLink) {
                subcategoryLink.classList.add('active');
                
                // Ensure the submenu is visible
                const submenu = categoryLink.closest('.nav-item-container').querySelector('.subcategories');
                if (submenu) {
                    submenu.style.display = 'block';
                }
            }
        }
    }
}
// Update product list header
// Also make sure to update the product listing header to include discount information
function updateProductListHeader(categorySlug, categoryName) {
    const breadcrumb = document.getElementById('breadcrumb');
    const title = document.getElementById('categoryTitle');
    
    breadcrumb.innerHTML = `
        <a href="#">Home</a>
        <span>›</span>
        <span>${categoryName}${currentSubcategory ? ` › ${currentSubcategory}` : ''}</span>
    `;
    
    title.textContent = `${categoryName}${currentSubcategory ? ` (${currentSubcategory})` : ''}`;
    
    // Add event listener to breadcrumb
    breadcrumb.querySelector('a').addEventListener('click', (e) => {
        e.preventDefault();
        loadProductsFromFirebase();
    });
    
    // Add discount info to header if applicable
    if (currentSubcategory) {
        const discountInfo = document.createElement('div');
        discountInfo.className = 'discount-info';
        discountInfo.innerHTML = `<strong>Discount:</strong> ${currentSubcategory.discountPercent}% off`;
        title.parentNode.insertBefore(discountInfo, title.nextSibling);
    }
}
// Search products
function searchProducts(searchTerm) {
    const productsRef = database.ref('products');
    
    productsRef.once('value', (snapshot) => {
        const productsData = snapshot.val();
        if (productsData) {
            const filteredProducts = {};
            
            Object.keys(productsData).forEach(productId => {
                const product = productsData[productId];
                if (product.name.toLowerCase().includes(searchTerm)) {
                    filteredProducts[productId] = product;
                }
            });
            
            const container = document.getElementById('productsContainer') || document.getElementById('productsGrid').parentElement;
            container.innerHTML = `
                <div class="breadcrumb.innerHTML">
                    <a href="#">Home</a>
                    <span>›</span>
                    <span>Search Results for "${searchTerm}"</span>
                </div>
                <div class="product-list-header">
                    <h1>Search Results for "${searchTerm}"</h1>
                    <div class="product-count">
                        Found ${Object.keys(filteredProducts).length} products
                    </div>
                </div>
                <div class="products-grid" id="productsGrid"></div>
            `;
            
            renderProducts(filteredProducts);
            
            // Add event listener to breadcrumb
            container.querySelector('.breadcrumb a').addEventListener('click', (e) => {
                e.preventDefault();
                loadProductsFromFirebase();
            });
        }
    });
}
// Cart functions
function addToCart(productId, product) {
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: productId,
            name: product.name,
            price: product.price,
            image: product.imageUrl,
            unit: product.unit,
            quantity: 1
        });
    }
    
    localStorage.setItem('gurungbazaar-cart', JSON.stringify(cart));
    
    // Show add to cart notification
    showNotification(`${product.name} added to cart`);
}
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('gurungbazaar-cart', JSON.stringify(cart));
}
function updateCartCount() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    document.querySelectorAll('.cart-count').forEach(el => {
        el.textContent = count;
    });
}
function setupSubcategoryImageClicks() {
    // Use event delegation to handle clicks on subcategory images
    document.addEventListener('click', function(e) {
        // Check if the clicked element is a subcategory image in the subcategories page
        const subcategoryImage = e.target.closest('.subcategory-card .subcategory-image img');
        if (!subcategoryImage) return;
        
        // Find the parent subcategory card
        const subcategoryCard = e.target.closest('.subcategory-card');
        if (!subcategoryCard) return;
        
        // Find the subcategory name element
        const subcategoryNameElement = subcategoryCard.querySelector('.subcategory-name');
        if (!subcategoryNameElement) return;
        
        const subcategoryName = subcategoryNameElement.textContent;
        
        // Find the category this subcategory belongs to
        const categoriesRef = database.ref('categories');
        categoriesRef.once('value', (snapshot) => {
            const categoriesData = snapshot.val();
            if (categoriesData) {
                let foundCategory = null;
                let foundSubcategory = null;
                
                // Search through all categories and subcategories
                Object.keys(categoriesData).forEach(categoryId => {
                    const category = categoriesData[categoryId];
                    if (category.subcategories) {
                        Object.keys(category.subcategories).forEach(subcatId => {
                            const subcategory = category.subcategories[subcatId];
                            if (subcategory.name === subcategoryName) {
                                foundCategory = category;
                                foundSubcategory = subcategory;
                            }
                        });
                    }
                });
                
                // If we found the subcategory, navigate to it using the existing navigation logic
                if (foundCategory && foundSubcategory) {
                    // Hide all other pages first
                    document.getElementById('heroSection').classList.add('hidden');
                    document.getElementById('homepageContent').classList.add('hidden');
                    document.getElementById('subcategoriesDisplayPage').classList.add('hidden');
                    document.getElementById('discountsPage')?.classList.remove('active');
                    
                    // Show sidebar and products content
                    document.querySelector('.category-sidebar')?.classList.remove('hidden');
                    document.querySelector('.products-content')?.classList.remove('hidden');
                    
                    // Load products for this subcategory using the existing function
                    loadProductsBySubcategory(foundCategory, foundSubcategory);
                    
                    // Update URL
                    window.location.hash = foundSubcategory.slug;
                    
                    // Prevent default behavior
                    e.preventDefault();
                    e.stopPropagation();
                    return false;
                }
            }
        });
        
        // Prevent default behavior
        e.preventDefault();
        e.stopPropagation();
        return false;
    });
}

function navigateToSubcategory(category, subcategory) {
    // Hide homepage content
    document.getElementById('heroSection').classList.add('hidden');
    document.getElementById('homepageContent').classList.add('hidden');
    
    // Set current category/subcategory
    currentCategory = category.slug;
    currentSubcategory = subcategory.slug;
    
    // Update URL hash
    window.location.hash = subcategory.slug;
    
    // Update the sidebar to show this category with subcategories
    renderSingleCategoryInSidebar(category);
    
    // Load products for this subcategory
    loadProductsBySubcategory(category, subcategory);
}
// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        </div>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}