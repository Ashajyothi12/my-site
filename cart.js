let cart = [];

function initCart() {
    // Load cart from localStorage if available
    const savedCart = localStorage.getItem('freshmart-cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartCount();
    }
    
    // Create cart overlay
    const overlay = document.createElement('div');
    overlay.className = 'cart-overlay';
    overlay.id = 'cartOverlay';
    document.body.appendChild(overlay);
    
    // Toggle cart visibility
    document.querySelector('.cart-icon').addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation(); // Add this to prevent event bubbling
        toggleCart();
    });
    
    // Make sure overlay click closes cart
    document.getElementById('cartOverlay').addEventListener('click', function(e) {
        e.stopPropagation();
        toggleCart();
    });
    
    // Close button
    document.querySelector('.close-cart').addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        toggleCart();
    });
    
    // Update cart display
    updateCartDisplay();
}

function toggleCart() {
    document.getElementById('cartSidebar').classList.toggle('active');
    document.getElementById('cartOverlay').classList.toggle('active');
}

function addToCart(product, quantity = 1) {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            originalPrice: product.originalPrice,
            unit: product.unit,
            image: product.image,
            quantity: quantity
        });
    }
    
    // Save to localStorage
    localStorage.setItem('freshmart-cart', JSON.stringify(cart));
    
    // Update UI
    updateCartDisplay();
    updateCartCount();
    showAddedToCartMessage(product.name);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('freshmart-cart', JSON.stringify(cart));
    updateCartDisplay();
    updateCartCount();
}

function updateCartDisplay() {
    const cartItemsContainer = document.querySelector('.cart-items');
    const cartTotal = document.querySelector('.total-amount');
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p>Your cart is empty</p>';
        cartTotal.textContent = '$0.00';
        return;
    }
    
    let total = 0;
    cartItemsContainer.innerHTML = '';
    
    cart.forEach(item => {
        total += item.price * item.quantity;
        
        // Calculate savings if there's an original price
        const savings = item.originalPrice ? (item.originalPrice - item.price) * item.quantity : 0;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">
                    $${item.price.toFixed(2)} / ${item.unit}
                    ${savings > 0 ? `<span class="savings">Save $${savings.toFixed(2)}</span>` : ''}
                </div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn minus" data-id="${item.id}">-</button>
                    <input type="number" class="quantity-input" value="${item.quantity}" min="1" data-id="${item.id}">
                    <button class="quantity-btn plus" data-id="${item.id}">+</button>
                </div>
                <div class="remove-item" data-id="${item.id}">Remove</div>
            </div>
        `;
        cartItemsContainer.appendChild(cartItem);
    });
    
    cartTotal.textContent = `$${total.toFixed(2)}`;
    
    // Add event listeners to quantity controls
    document.querySelectorAll('.quantity-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = parseInt(this.dataset.id);
            const item = cart.find(i => i.id === productId);
            
            if (this.classList.contains('minus')) {
                if (item.quantity > 1) {
                    item.quantity--;
                } else {
                    removeFromCart(productId);
                    return;
                }
            } else if (this.classList.contains('plus')) {
                item.quantity++;
            }
            
            localStorage.setItem('freshmart-cart', JSON.stringify(cart));
            updateCartDisplay();
            updateCartCount();
        });
    });
    
    document.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('change', function() {
            const productId = parseInt(this.dataset.id);
            const item = cart.find(i => i.id === productId);
            const newQuantity = parseInt(this.value) || 1;
            
            item.quantity = newQuantity;
            localStorage.setItem('freshmart-cart', JSON.stringify(cart));
            updateCartDisplay();
            updateCartCount();
        });
    });
    
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = parseInt(this.dataset.id);
            removeFromCart(productId);
        });
    });
}

function updateCartCount() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    document.querySelector('.cart-count').textContent = count;
}

function showAddedToCartMessage(productName) {
    const message = document.createElement('div');
    message.className = 'cart-message';
    message.innerHTML = `
        <div class="message-content">
            <i class="fas fa-check-circle"></i>
            <span>${productName} added to cart</span>
        </div>
    `;
    document.body.appendChild(message);
    
    setTimeout(() => {
        message.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        message.classList.remove('show');
        setTimeout(() => {
            message.remove();
        }, 300);
    }, 3000);
}

// Initialize cart when DOM is loaded
document.addEventListener('DOMContentLoaded', initCart);