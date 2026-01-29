// ========== КОНСТАНТЫ И ПЕРЕМЕННЫЕ ==========
let products = JSON.parse(localStorage.getItem('alertProducts')) || [
    {
        id: 1,
        name: "Кожаный пиджак",
        price: 15900,
        category: ["mens"],
        image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=400&fit=crop",
        description: "Настоящая классика среди кожаных вещей!"
    },
    {
        id: 2,
        name: "Шёлковая рубашка",
        price: 8900,
        category: ["womens"],
        image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&h=400&fit=crop",
        description: "Легкий шелковый материал подчеркнет женственность."
    },
    {
        id: 3,
        name: "Хлопковые брюки",
        price: 6900,
        category: ["mens"],
        image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400&h=400&fit=crop",
        description: "Изысканный образ на каждый день."
    },
    {
        id: 4,
        name: "Вечернее платье",
        price: 12900,
        category: ["womens"],
        image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400&h=400&fit=crop",
        description: "Непревзойденный выбор для особых случаев."
    }
];

let cart = JSON.parse(localStorage.getItem('alertCart')) || [];
let nextProductId = Math.max(...products.map(p => p.id), 0) + 1;

// ========== ЭЛЕМЕНТЫ DOM ==========
const productsGrid = document.getElementById('productsGrid');
const navLinks = document.querySelectorAll('.nav-link');
const menuToggleBtn = document.querySelector('.menu-toggle');
const cartToggleBtn = document.getElementById('cartToggle');
const cartCloseBtn = document.getElementById('cartClose');
const cartOverlay = document.getElementById('cartOverlay');
const cartSidebar = document.getElementById('cartSidebar');
const cartBody = document.getElementById('cartBody');
const cartEmpty = document.getElementById('cartEmpty');
const cartCount = document.getElementById('cartCount');
const totalPrice = document.getElementById('totalPrice');
const checkoutBtn = document.getElementById('checkoutBtn');
const clearCartBtn = document.getElementById('clearCartBtn');

const adminToggleBtn = document.getElementById('adminToggle');
const adminCloseBtn = document.getElementById('adminClose');
const adminOverlay = document.getElementById('adminOverlay');
const adminSidebar = document.getElementById('adminSidebar');
const adminNotificationBadge = document.getElementById('adminNotificationBadge');

const addProductForm = document.getElementById('addProductForm');
const adminProductsList = document.getElementById('adminProductsList');
const productsCount = document.getElementById('productsCount');
const exportProductsBtn = document.getElementById('exportProductsBtn');
const resetProductsBtn = document.getElementById('resetProductsBtn');
const clearAllNotificationsBtn = document.getElementById('clearAllNotifications');

const newOrdersList = document.getElementById('newOrdersList');
const customOrdersList = document.getElementById('customOrdersList');
const newOrdersCount = document.getElementById('newOrdersCount');
const customOrdersCount = document.getElementById('customOrdersCount');

const orderModal = document.getElementById('orderModal');
const orderModalOverlay = document.getElementById('orderModalOverlay');
const orderModalClose = document.getElementById('orderModalClose');
const orderForm = document.getElementById('orderForm');
const orderItems = document.getElementById('orderItems');
const orderTotalPrice = document.getElementById('orderTotalPrice');

const successModal = document.getElementById('successModal');
const successModalOverlay = document.getElementById('successModalOverlay');
const orderNumber = document.getElementById('orderNumber');
const successName = document.getElementById('successName');
const successPhone = document.getElementById('successPhone');
const successCity = document.getElementById('successCity');
const closeSuccessBtn = document.getElementById('closeSuccessBtn');

const customOrderForm = document.getElementById('customOrderForm');
const continueShopping = document.querySelector('.continue-shopping');

// ========== ФУНКЦИИ ХРАНЕНИЯ ==========
function saveProducts() {
    localStorage.setItem('alertProducts', JSON.stringify(products));
    updateProductsCount();
}

function saveCart() {
    localStorage.setItem('alertCart', JSON.stringify(cart));
    updateCartCount();
}

function saveOrders(orders) {
    localStorage.setItem('alertOrders', JSON.stringify(orders));
    updateAdminNotifications();
}

function saveCustomOrders(customOrders) {
    localStorage.setItem('alertCustomOrders', JSON.stringify(customOrders));
    updateAdminNotifications();
}

// ========== ФУНКЦИИ УВЕДОМЛЕНИЙ ==========
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 
                          type === 'error' ? 'exclamation-circle' : 
                          type === 'warning' ? 'exclamation-triangle' : 
                          'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Удаляем старые уведомления
    const oldNotifications = document.querySelectorAll('.notification');
    oldNotifications.forEach(n => n.remove());
    
    // Добавляем новое
    document.body.appendChild(notification);
    
    // Автоудаление через 5 секунд
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(-20px)';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// ========== ФУНКЦИИ КОРЗИНЫ (ИСПРАВЛЕННЫЕ) ==========
function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
}

function updateTotalPrice() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalPrice.textContent = `${total.toLocaleString('ru-RU')} ₽`;
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        showNotification('Товар не найден', 'error');
        return;
    }
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }
    
    saveCart();
    renderCartItems();
    showNotification(`${product.name} добавлен в корзину!`, 'success');
    
    // Анимация добавления в корзину
    cartToggleBtn.classList.add('added-to-cart');
    setTimeout(() => {
        cartToggleBtn.classList.remove('added-to-cart');
    }, 300);
}

function removeFromCart(productId) {
    const item = cart.find(item => item.id === productId);
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    renderCartItems();
    if (item) {
        showNotification(`${item.name} удален из корзины`, 'warning');
    }
}

function updateQuantity(productId, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(productId);
        return;
    }
    
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = newQuantity;
        saveCart();
        renderCartItems();
    }
}

function clearCart() {
    if (cart.length === 0) {
        showNotification('Корзина уже пуста', 'warning');
        return;
    }
    
    if (confirm('Вы уверены, что хотите очистить корзину?')) {
        cart = [];
        saveCart();
        renderCartItems();
        showNotification('Корзина очищена', 'warning');
    }
}

function renderCartItems() {
    cartBody.innerHTML = '';
    
    if (cart.length === 0) {
        cartEmpty.style.display = 'block';
        cartBody.appendChild(cartEmpty);
    } else {
        cartEmpty.style.display = 'none';
        
        cart.forEach(item => {
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="cart-item-image" 
                     onerror="this.src='https://via.placeholder.com/70x70/333/ffcd3c?text=Товар'">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">${item.price.toLocaleString('ru-RU')} ₽</div>
                </div>
                <div class="cart-item-controls">
                    <button class="quantity-btn decrease" data-id="${item.id}" title="Уменьшить">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="cart-item-quantity">${item.quantity}</span>
                    <button class="quantity-btn increase" data-id="${item.id}" title="Увеличить">
                        <i class="fas fa-plus"></i>
                    </button>
                    <button class="remove-item" data-id="${item.id}" title="Удалить">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            cartBody.appendChild(cartItem);
        });
    }
    
    updateTotalPrice();
    
    // Обработчики для кнопок в корзине (добавляем только если они есть)
    setTimeout(() => {
        document.querySelectorAll('.decrease').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                const item = cart.find(item => item.id === id);
                if (item) updateQuantity(id, item.quantity - 1);
            });
        });
        
        document.querySelectorAll('.increase').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                const item = cart.find(item => item.id === id);
                if (item) updateQuantity(id, item.quantity + 1);
            });
        });
        
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                removeFromCart(id);
            });
        });
    }, 0);
}

// ========== ФУНКЦИИ ОФОРМЛЕНИЯ ЗАКАЗА ==========
function openOrderModal() {
    if (cart.length === 0) {
        showNotification('Корзина пуста!', 'error');
        return;
    }
    
    // Заполняем данные в форме
    renderOrderItems();
    
    // Показываем модальное окно
    orderModal.style.display = 'block';
    orderModalOverlay.style.display = 'block';
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
        orderModal.classList.add('active');
    }, 10);
    
    // Закрываем корзину
    closeCart();
}

function closeOrderModal() {
    orderModal.classList.remove('active');
    setTimeout(() => {
        orderModal.style.display = 'none';
        orderModalOverlay.style.display = 'none';
        document.body.style.overflow = '';
    }, 300);
}

function renderOrderItems() {
    orderItems.innerHTML = '';
    
    cart.forEach(item => {
        const orderItem = document.createElement('div');
        orderItem.className = 'order-item';
        orderItem.innerHTML = `
            <span>${item.name} x${item.quantity}</span>
            <span>${(item.price * item.quantity).toLocaleString('ru-RU')} ₽</span>
        `;
        orderItems.appendChild(orderItem);
    });
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    orderTotalPrice.textContent = `${total.toLocaleString('ru-RU')} ₽`;
}

function submitOrder(event) {
    event.preventDefault();
    
    // Получаем данные формы
    const name = document.getElementById('orderName').value.trim();
    const phone = document.getElementById('orderPhone').value.trim();
    const city = document.getElementById('orderCity').value.trim();
    const address = document.getElementById('orderAddress').value.trim();
    const comment = document.getElementById('orderComment').value.trim();
    
    // Валидация
    if (!name || !phone || !city) {
        showNotification('Заполните обязательные поля: имя, телефон и город', 'error');
        return;
    }
    
    // Телефонная валидация
    const phoneRegex = /^(\+7|8)[\s\-]?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}$/;
    if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
        showNotification('Введите корректный номер телефона', 'error');
        return;
    }
    
    // Генерируем номер заказа
    const newOrderNumber = 'ORD-' + Date.now().toString().slice(-6);
    
    // Сохраняем заказ в localStorage
    const order = {
        id: newOrderNumber,
        date: new Date().toLocaleString('ru-RU'),
        customer: { name, phone, city, address, comment },
        items: [...cart],
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        status: 'new'
    };
    
    // Сохраняем заказ
    const orders = JSON.parse(localStorage.getItem('alertOrders')) || [];
    orders.push(order);
    saveOrders(orders);
    
    // Закрываем модалку заказа
    closeOrderModal();
    
    // Показываем модалку успеха
    showSuccessModal(name, phone, city, newOrderNumber);
    
    // Очищаем корзину
    cart = [];
    saveCart();
    renderCartItems();
    
    // Показываем уведомление
    showNotification('Заказ успешно оформлен! Ожидайте звонка менеджера.', 'success');
    
    // Обновляем список заказов в админке
    if (adminSidebar.classList.contains('active')) {
        renderAdminOrders();
    }
}

function showSuccessModal(name, phone, city, orderNumber) {
    successName.textContent = name;
    successPhone.textContent = phone;
    successCity.textContent = city;
    orderNumber.textContent = orderNumber;
    
    successModal.style.display = 'block';
    successModalOverlay.style.display = 'block';
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
        successModal.classList.add('active');
    }, 10);
}

function closeSuccessModal() {
    successModal.classList.remove('active');
    setTimeout(() => {
        successModal.style.display = 'none';
        successModalOverlay.style.display = 'none';
        document.body.style.overflow = '';
    }, 300);
}

// ========== ФУНКЦИИ КАТАЛОГА ==========
function renderProducts(filteredProducts = products) {
    productsGrid.innerHTML = '';
    
    filteredProducts.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}" 
                 onerror="this.src='https://via.placeholder.com/400x400/333/ffcd3c?text=Изображение+отсутствует'">
            <h3 class="product-name">${product.name}</h3>
            <p class="product-description">${product.description}</p>
            <p class="product-price">${product.price.toLocaleString('ru-RU')} ₽</p>
            <button class="add-to-cart-btn" data-id="${product.id}">
                <i class="fas fa-cart-plus"></i> В корзину
            </button>
        `;
        productsGrid.appendChild(card);
    });
    
    // Обработчики для кнопок "В корзину"
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const productId = parseInt(btn.dataset.id);
            addToCart(productId);
        });
    });
}

function filterProducts(category) {
    if (category === 'all') {
        renderProducts(products);
    } else {
        const filtered = products.filter(p => p.category.includes(category));
        renderProducts(filtered);
    }
}

// ========== ФУНКЦИИ КАСТОМНЫХ ЗАКАЗОВ ==========
function submitCustomOrder(event) {
    event.preventDefault();
    
    const name = document.getElementById('customName').value.trim();
    const phone = document.getElementById('customPhone').value.trim();
    const city = document.getElementById('customCity').value.trim();
    const description = document.getElementById('customDescription').value.trim();
    const productType = document.getElementById('customProductType').value;
    
    if (!name || !phone || !city || !description) {
        showNotification('Заполните все обязательные поля', 'error');
        return;
    }
    
    // Телефонная валидация
    const phoneRegex = /^(\+7|8)[\s\-]?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}$/;
    if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
        showNotification('Введите корректный номер телефона', 'error');
        return;
    }
    
    // Сохраняем заказ кастомного принта
    const customOrder = {
        id: 'CUST-' + Date.now().toString().slice(-6),
        date: new Date().toLocaleString('ru-RU'),
        customer: { name, phone, city },
        productType,
        description,
        status: 'new'
    };
    
    const customOrders = JSON.parse(localStorage.getItem('alertCustomOrders')) || [];
    customOrders.push(customOrder);
    saveCustomOrders(customOrders);
    
    // Сбрасываем форму
    customOrderForm.reset();
    
    // Показываем уведомление
    showNotification('Ваша заявка на кастомный принт отправлена! Мы свяжемся с вами в течение 2 часов.', 'success');
    
    // Обновляем список заказов в админке
    if (adminSidebar.classList.contains('active')) {
        renderAdminOrders();
    }
}

// ========== ФУНКЦИИ АДМИН-ПАНЕЛИ ==========
function updateProductsCount() {
    productsCount.textContent = products.length;
}

function updateAdminNotifications() {
    const orders = JSON.parse(localStorage.getItem('alertOrders')) || [];
    const customOrders = JSON.parse(localStorage.getItem('alertCustomOrders')) || [];
    
    const newOrders = orders.filter(order => order.status === 'new');
    const newCustomOrders = customOrders.filter(order => order.status === 'new');
    
    const totalNotifications = newOrders.length + newCustomOrders.length;
    
    if (totalNotifications > 0) {
        adminNotificationBadge.textContent = totalNotifications;
        adminNotificationBadge.style.display = 'flex';
    } else {
        adminNotificationBadge.style.display = 'none';
    }
    
    // Обновляем счетчики в админке
    newOrdersCount.textContent = newOrders.length;
    customOrdersCount.textContent = newCustomOrders.length;
}

function renderAdminProductsList() {
    adminProductsList.innerHTML = '';
    
    if (products.length === 0) {
        adminProductsList.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">Товаров нет</p>';
        return;
    }
    
    products.forEach(product => {
        const productItem = document.createElement('div');
        productItem.className = 'admin-product-item';
        productItem.innerHTML = `
            <div class="admin-product-info">
                <div class="admin-product-name">${product.name}</div>
                <div class="admin-product-price">${product.price.toLocaleString('ru-RU')} ₽</div>
                <div class="admin-product-categories">
                    ${product.category.map(cat => `<span class="category-badge">${getCategoryName(cat)}</span>`).join('')}
                </div>
            </div>
            <div class="admin-product-actions">
                <button class="delete-product-btn" data-id="${product.id}" title="Удалить товар">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        adminProductsList.appendChild(productItem);
    });
    
    // Обработчики для кнопок удаления
    document.querySelectorAll('.delete-product-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const productId = parseInt(btn.dataset.id);
            deleteProduct(productId);
        });
    });
}

function getCategoryName(category) {
    const categories = {
        'mens': 'Мужская',
        'womens': 'Женская',
        'custom': 'Кастом'
    };
    return categories[category] || category;
}

function renderAdminOrders() {
    const orders = JSON.parse(localStorage.getItem('alertOrders')) || [];
    const customOrders = JSON.parse(localStorage.getItem('alertCustomOrders')) || [];
    
    // Рендерим обычные заказы
    newOrdersList.innerHTML = '';
    
    const newOrders = orders.filter(order => order.status === 'new');
    
    if (newOrders.length === 0) {
        newOrdersList.innerHTML = `
            <div class="empty-orders">
                <i class="fas fa-check-circle"></i>
                <p>Новых заказов нет</p>
            </div>
        `;
    } else {
        newOrders.forEach(order => {
            const orderCard = document.createElement('div');
            orderCard.className = 'order-card new';
            orderCard.innerHTML = `
                <div class="order-header">
                    <div class="order-number">${order.id}</div>
                    <div class="order-date">${order.date}</div>
                </div>
                <div class="order-customer">
                    <div><i class="fas fa-user"></i> ${order.customer.name}</div>
                    <div><i class="fas fa-phone"></i> ${order.customer.phone}</div>
                    <div><i class="fas fa-city"></i> ${order.customer.city}</div>
                </div>
                <div class="order-items-list">
                    ${order.items.map(item => `${item.name} x${item.quantity}`).join(', ')}
                </div>
                <div class="order-total">Итого: ${order.total.toLocaleString('ru-RU')} ₽</div>
                <div class="order-actions">
                    <button class="order-action-btn process" data-id="${order.id}">
                        <i class="fas fa-cog"></i> В обработку
                    </button>
                    <button class="order-action-btn complete" data-id="${order.id}">
                        <i class="fas fa-check"></i> Выполнен
                    </button>
                    <button class="order-action-btn delete" data-id="${order.id}">
                        <i class="fas fa-trash"></i> Удалить
                    </button>
                </div>
            `;
            newOrdersList.appendChild(orderCard);
        });
    }
    
    // Рендерим кастомные заказы
    customOrdersList.innerHTML = '';
    
    const newCustomOrders = customOrders.filter(order => order.status === 'new');
    
    if (newCustomOrders.length === 0) {
        customOrdersList.innerHTML = `
            <div class="empty-orders">
                <i class="fas fa-check-circle"></i>
                <p>Новых заявок нет</p>
            </div>
        `;
    } else {
        newCustomOrders.forEach(order => {
            const customOrderCard = document.createElement('div');
            customOrderCard.className = 'custom-order-card';
            customOrderCard.innerHTML = `
                <div class="order-header">
                    <div class="order-number">${order.id}</div>
                    <div class="order-date">${order.date}</div>
                </div>
                <div class="order-customer">
                    <div><i class="fas fa-user"></i> ${order.customer.name}</div>
                    <div><i class="fas fa-phone"></i> ${order.customer.phone}</div>
                    <div><i class="fas fa-city"></i> ${order.customer.city}</div>
                </div>
                <div class="product-type">${getProductTypeName(order.productType)}</div>
                <div class="order-description">${order.description}</div>
                <div class="order-actions">
                    <button class="order-action-btn process" data-id="${order.id}" data-type="custom">
                        <i class="fas fa-cog"></i> В обработку
                    </button>
                    <button class="order-action-btn complete" data-id="${order.id}" data-type="custom">
                        <i class="fas fa-check"></i> Выполнен
                    </button>
                    <button class="order-action-btn delete" data-id="${order.id}" data-type="custom">
                        <i class="fas fa-trash"></i> Удалить
                    </button>
                </div>
            `;
            customOrdersList.appendChild(customOrderCard);
        });
    }
    
    // Добавляем обработчики для кнопок заказов
    addOrderEventListeners();
}

function getProductTypeName(type) {
    const types = {
        't-shirt': 'Футболка',
        'hoodie': 'Худи/Толстовка',
        'jacket': 'Куртка/Пиджак',
        'pants': 'Брюки/Штаны',
        'cap': 'Кепка/Шапка',
        'other': 'Другое'
    };
    return types[type] || type;
}

function addOrderEventListeners() {
    // Обработчики для обычных заказов
    document.querySelectorAll('.order-action-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const orderId = this.dataset.id;
            const isCustom = this.dataset.type === 'custom';
            const action = this.classList.contains('process') ? 'process' : 
                         this.classList.contains('complete') ? 'complete' : 'delete';
            
            handleOrderAction(orderId, isCustom, action);
        });
    });
}

function handleOrderAction(orderId, isCustom, action) {
    if (isCustom) {
        let customOrders = JSON.parse(localStorage.getItem('alertCustomOrders')) || [];
        const orderIndex = customOrders.findIndex(order => order.id === orderId);
        
        if (orderIndex !== -1) {
            if (action === 'process') {
                customOrders[orderIndex].status = 'processing';
                showNotification('Заказ переведен в обработку', 'info');
            } else if (action === 'complete') {
                customOrders[orderIndex].status = 'completed';
                showNotification('Заказ отмечен как выполненный', 'success');
            } else if (action === 'delete') {
                if (confirm('Удалить эту заявку?')) {
                    customOrders.splice(orderIndex, 1);
                    showNotification('Заявка удалена', 'warning');
                } else {
                    return;
                }
            }
            
            saveCustomOrders(customOrders);
            renderAdminOrders();
            updateAdminNotifications();
        }
    } else {
        let orders = JSON.parse(localStorage.getItem('alertOrders')) || [];
        const orderIndex = orders.findIndex(order => order.id === orderId);
        
        if (orderIndex !== -1) {
            if (action === 'process') {
                orders[orderIndex].status = 'processing';
                showNotification('Заказ переведен в обработку', 'info');
            } else if (action === 'complete') {
                orders[orderIndex].status = 'completed';
                showNotification('Заказ отмечен как выполненный', 'success');
            } else if (action === 'delete') {
                if (confirm('Удалить этот заказ?')) {
                    orders.splice(orderIndex, 1);
                    showNotification('Заказ удален', 'warning');
                } else {
                    return;
                }
            }
            
            saveOrders(orders);
            renderAdminOrders();
            updateAdminNotifications();
        }
    }
}

function clearAllNotifications() {
    if (confirm('Очистить все уведомления о новых заказах?')) {
        let orders = JSON.parse(localStorage.getItem('alertOrders')) || [];
        let customOrders = JSON.parse(localStorage.getItem('alertCustomOrders')) || [];
        
        // Помечаем все заказы как обработанные
        orders = orders.map(order => ({ ...order, status: 'processing' }));
        customOrders = customOrders.map(order => ({ ...order, status: 'processing' }));
        
        saveOrders(orders);
        saveCustomOrders(customOrders);
        renderAdminOrders();
        updateAdminNotifications();
        
        showNotification('Все уведомления очищены', 'success');
    }
}

function addProduct(event) {
    event.preventDefault();
    
    const name = document.getElementById('productName').value.trim();
    const price = parseInt(document.getElementById('productPrice').value);
    const description = document.getElementById('productDescription').value.trim();
    const image = document.getElementById('productImage').value.trim();
    
    const selectedCategories = Array.from(document.querySelectorAll('input[name="category"]:checked'))
        .map(checkbox => checkbox.value);
    
    if (!name || isNaN(price) || price < 0 || !image) {
        showNotification('Заполните все обязательные поля корректно', 'error');
        return;
    }
    
    if (selectedCategories.length === 0) {
        showNotification('Выберите хотя бы одну категорию', 'error');
        return;
    }
    
    const newProduct = {
        id: nextProductId++,
        name,
        price,
        description: description || 'Описание отсутствует',
        image,
        category: selectedCategories
    };
    
    products.push(newProduct);
    saveProducts();
    renderProducts();
    renderAdminProductsList();
    
    // Сброс формы
    addProductForm.reset();
    document.getElementById('productImage').value = 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=400&fit=crop';
    
    showNotification(`Товар "${name}" успешно добавлен!`, 'success');
}

function deleteProduct(productId) {
    if (!confirm('Удалить этот товар?')) return;
    
    const product = products.find(p => p.id === productId);
    products = products.filter(p => p.id !== productId);
    
    // Также удаляем из корзины
    cart = cart.filter(item => item.id !== productId);
    
    saveProducts();
    saveCart();
    renderProducts();
    renderCartItems();
    renderAdminProductsList();
    
    if (product) {
        showNotification(`Товар "${product.name}" удален`, 'warning');
    }
}

function exportProducts() {
    const dataStr = JSON.stringify(products, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'alert-products-' + new Date().toISOString().split('T')[0] + '.json';
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showNotification('Товары экспортированы в JSON файл', 'success');
}

function resetProducts() {
    if (!confirm('Восстановить начальные товары? Текущие товары будут удалены.')) return;
    
    products = [
        {
            id: 1,
            name: "Кожаный пиджак",
            price: 15900,
            category: ["mens"],
            image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=400&fit=crop",
            description: "Настоящая классика среди кожаных вещей!"
        },
        {
            id: 2,
            name: "Шёлковая рубашка",
            price: 8900,
            category: ["womens"],
            image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&h=400&fit=crop",
            description: "Легкий шелковый материал подчеркнет женственность."
        },
        {
            id: 3,
            name: "Хлопковые брюки",
            price: 6900,
            category: ["mens"],
            image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400&h=400&fit=crop",
            description: "Изысканный образ на каждый день."
        },
        {
            id: 4,
            name: "Вечернее платье",
            price: 12900,
            category: ["womens"],
            image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400&h=400&fit=crop",
            description: "Непревзойденный выбор для особых случаев."
        }
    ];
    
    nextProductId = 5;
    saveProducts();
    renderProducts();
    renderAdminProductsList();
    showNotification('Товары сброшены к начальным', 'warning');
}

// ========== ФУНКЦИИ УПРАВЛЕНИЯ ПАНЕЛЯМИ ==========
function openCart() {
    cartSidebar.classList.add('active');
    cartOverlay.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    cartSidebar.classList.remove('active');
    cartOverlay.style.display = 'none';
    document.body.style.overflow = '';
}

function openAdmin() {
    adminSidebar.classList.add('active');
    adminOverlay.style.display = 'block';
    document.body.style.overflow = 'hidden';
    renderAdminOrders();
}

function closeAdmin() {
    adminSidebar.classList.remove('active');
    adminOverlay.style.display = 'none';
    document.body.style.overflow = '';
}

// ========== ИНИЦИАЛИЗАЦИЯ ==========
function init() {
    // Рендер товаров
    renderProducts();
    renderCartItems();
    renderAdminProductsList();
    updateCartCount();
    updateProductsCount();
    updateAdminNotifications();
    
    // Навигация по категориям
    navLinks.forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            const category = link.dataset.category;
            filterProducts(category);
        });
    });
    
    // Мобильное меню
    menuToggleBtn.addEventListener('click', () => {
        document.querySelector('.nav').classList.toggle('active');
    });
    
    // ===== КОРЗИНА =====
    cartToggleBtn.addEventListener('click', openCart);
    cartCloseBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);
    
    // Продолжить покупки
    if (continueShopping) {
        continueShopping.addEventListener('click', (e) => {
            e.preventDefault();
            closeCart();
            document.querySelector('.catalog').scrollIntoView({ behavior: 'smooth' });
        });
    }
    
    // Очистка корзины
    clearCartBtn.addEventListener('click', clearCart);
    
    // Оформление заказа
    checkoutBtn.addEventListener('click', openOrderModal);
    
    // ===== МОДАЛЬНОЕ ОКНО ЗАКАЗА =====
    orderModalClose.addEventListener('click', closeOrderModal);
    orderModalOverlay.addEventListener('click', closeOrderModal);
    
    // Форма заказа
    orderForm.addEventListener('submit', submitOrder);
    
    // ===== МОДАЛЬНОЕ ОКНО УСПЕХА =====
    closeSuccessBtn.addEventListener('click', () => {
        closeSuccessModal();
        closeCart();
    });
    
    successModalOverlay.addEventListener('click', closeSuccessModal);
    
    // ===== КАСТОМНЫЙ ЗАКАЗ =====
    customOrderForm.addEventListener('submit', submitCustomOrder);
    
    // ===== АДМИН-ПАНЕЛЬ =====
    adminToggleBtn.addEventListener('click', openAdmin);
    adminCloseBtn.addEventListener('click', closeAdmin);
    adminOverlay.addEventListener('click', closeAdmin);
    
    // Добавление товара
    addProductForm.addEventListener('submit', addProduct);
    
    // Экспорт товаров
    exportProductsBtn.addEventListener('click', exportProducts);
    
    // Сброс товаров
    resetProductsBtn.addEventListener('click', resetProducts);
    
    // Очистка уведомлений
    if (clearAllNotificationsBtn) {
        clearAllNotificationsBtn.addEventListener('click', clearAllNotifications);
    }
    
    // Горячие клавиши
    document.addEventListener('keydown', (e) => {
        // Ctrl+Shift+A - открыть админку
        if (e.ctrlKey && e.shiftKey && e.key === 'A') {
            e.preventDefault();
            openAdmin();
        }
        
        // Esc - закрыть все панели
        if (e.key === 'Escape') {
            closeCart();
            closeAdmin();
            closeOrderModal();
            closeSuccessModal();
        }
    });
    
    // Анимация при загрузке
    setTimeout(() => {
        document.body.style.opacity = '1';
        document.body.style.transform = 'translateY(0)';
    }, 100);
}

// Стили для плавного появления
document.body.style.opacity = '0';
document.body.style.transform = 'translateY(20px)';
document.body.style.transition = 'opacity 0.5s ease, transform 0.5s ease';

// Запуск при полной загрузке страницы
document.addEventListener('DOMContentLoaded', init);