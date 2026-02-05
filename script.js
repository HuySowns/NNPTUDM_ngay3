const API_URL = 'https://api.escuelajs.co/api/v1/products';
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let itemsPerPage = 5;
let sortField = null;
let sortOrder = null;
let currentEditProduct = null;

// Fetch products từ API
async function fetchProducts() {
    try {
        document.getElementById('loading').style.display = 'flex';
        document.getElementById('error').style.display = 'none';
        
        const response = await fetch(API_URL, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        allProducts = await response.json();
        
        console.log('Products loaded:', allProducts);
        
        if (!Array.isArray(allProducts)) {
            allProducts = [];
            throw new Error('Dữ liệu API không hợp lệ');
        }
        
        if (allProducts.length === 0) {
            throw new Error('Không có sản phẩm nào từ API');
        }
        
        // Calculate statistics
        updateStatistics();
        
        // Initialize filteredProducts
        filteredProducts = [...allProducts];
        
        // Display first page
        displayProducts(1);
        
        document.getElementById('loading').style.display = 'none';
        document.getElementById('productTable').style.display = 'table';
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('loading').style.display = 'none';
        const errorDiv = document.getElementById('error');
        errorDiv.innerHTML = '❌ Lỗi: ' + error.message + '<br><small>Nếu lỗi CORS, vui lòng mở DevTools (F12) để kiểm tra</small>';
        errorDiv.style.display = 'block';
    }
}

// Update statistics
function updateStatistics() {
    document.getElementById('totalProducts').textContent = allProducts.length;
    
    const avgPrice = (allProducts.reduce((sum, p) => sum + (p.price || 0), 0) / allProducts.length).toFixed(2);
    document.getElementById('avgPrice').textContent = '$' + avgPrice;
    
    const categories = new Set(allProducts.map(p => p.category?.name).filter(Boolean));
    document.getElementById('categoryCount').textContent = categories.size;
}

// Display products
function displayProducts(page) {
    currentPage = page;
    const start = (page - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const pageProducts = filteredProducts.slice(start, end);
    
    const tbody = document.getElementById('productTableBody');
    tbody.innerHTML = '';
    
    if (pageProducts.length === 0) {
        const emptyRow = document.createElement('tr');
        const emptyCell = document.createElement('td');
        emptyCell.colSpan = 5;
        emptyCell.textContent = 'Không tìm thấy sản phẩm nào';
        emptyCell.style.textAlign = 'center';
        emptyCell.style.padding = '30px';
        emptyCell.style.color = '#999';
        emptyRow.appendChild(emptyCell);
        tbody.appendChild(emptyRow);
        updatePagination();
        return;
    }
    
    pageProducts.forEach(product => {
        const row = document.createElement('tr');
        row.className = 'product-row';
        row.style.cursor = 'pointer';
        row.addEventListener('click', () => showProductModal(product));
        
        const imageUrl = product.images && product.images[0] ? product.images[0] : 'https://via.placeholder.com/60';
        const categoryName = product.category?.name || 'N/A';
        const description = product.description || 'Không có mô tả';
        
        // ID cell
        const idCell = document.createElement('td');
        const idSpan = document.createElement('span');
        idSpan.className = 'product-id';
        idSpan.textContent = '#' + product.id;
        idCell.appendChild(idSpan);
        row.appendChild(idCell);
        
        // Image cell
        const imgCell = document.createElement('td');
        const img = document.createElement('img');
        img.src = imageUrl;
        img.alt = product.title;
        img.className = 'product-image';
        img.onerror = function() { this.src = 'https://via.placeholder.com/60'; };
        imgCell.appendChild(img);
        row.appendChild(imgCell);
        
        // Title + Description cell
        const titleCell = document.createElement('td');
        const titleSpan = document.createElement('span');
        titleSpan.className = 'product-title';
        titleSpan.textContent = product.title;
        titleCell.appendChild(titleSpan);
        
        const tooltip = document.createElement('div');
        tooltip.className = 'product-description-tooltip';
        const tooltipText = document.createElement('span');
        tooltipText.innerHTML = '<strong>Mô tả:</strong> ' + escapeHtml(description);
        tooltip.appendChild(tooltipText);
        titleCell.appendChild(tooltip);
        row.appendChild(titleCell);
        
        // Price cell
        const priceCell = document.createElement('td');
        const priceSpan = document.createElement('span');
        priceSpan.className = 'product-price';
        priceSpan.textContent = '$' + product.price;
        priceCell.appendChild(priceSpan);
        row.appendChild(priceCell);
        
        // Category cell
        const catCell = document.createElement('td');
        const catSpan = document.createElement('span');
        catSpan.className = 'product-category';
        catSpan.textContent = categoryName;
        catCell.appendChild(catSpan);
        row.appendChild(catCell);
        
        tbody.appendChild(row);
    });
    
    // Update pagination
    updatePagination();
}

// Helper function to escape HTML
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Update pagination buttons
function updatePagination() {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    const paginationContainer = document.getElementById('paginationContainer');
    paginationContainer.innerHTML = '';
    
    if (totalPages <= 1) return;
    
    // Previous button
    if (currentPage > 1) {
        const prevBtn = document.createElement('button');
        prevBtn.className = 'btn-pagination';
        prevBtn.textContent = '← Trước';
        prevBtn.onclick = () => displayProducts(currentPage - 1);
        paginationContainer.appendChild(prevBtn);
    }
    
    // Page buttons
    for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
        const pageBtn = document.createElement('button');
        pageBtn.className = 'btn-pagination' + (i === currentPage ? ' active' : '');
        pageBtn.textContent = i;
        pageBtn.onclick = () => displayProducts(i);
        paginationContainer.appendChild(pageBtn);
    }
    
    // Next button
    if (currentPage < totalPages) {
        const nextBtn = document.createElement('button');
        nextBtn.className = 'btn-pagination';
        nextBtn.textContent = 'Tiếp →';
        nextBtn.onclick = () => displayProducts(currentPage + 1);
        paginationContainer.appendChild(nextBtn);
    }
}

// Search/Filter function
function searchProducts(searchTerm) {
    const term = searchTerm.toLowerCase().trim();
    
    if (!term) {
        filteredProducts = [...allProducts];
    } else {
        filteredProducts = allProducts.filter(product => 
            product.title.toLowerCase().includes(term)
        );
    }
    
    // Update search info
    const searchInfo = document.getElementById('searchInfo');
    if (term) {
        searchInfo.textContent = `Tìm thấy ${filteredProducts.length} sản phẩm khớp với "${searchTerm}"`;
        searchInfo.style.display = 'block';
    } else {
        searchInfo.style.display = 'none';
    }
    
    // Reset to page 1 and display
    displayProducts(1);
}

// Sort function
function sortProducts(field) {
    // Toggle sort order
    if (sortField === field) {
        if (sortOrder === 'asc') {
            sortOrder = 'desc';
        } else if (sortOrder === 'desc') {
            sortField = null;
            sortOrder = null;
        }
    } else {
        sortField = field;
        sortOrder = 'asc';
    }
    
    // Update sort icons
    updateSortIcons();
    
    // Apply sorting
    if (sortField) {
        filteredProducts.sort((a, b) => {
            let aVal = a[sortField];
            let bVal = b[sortField];
            
            // Handle numeric comparison
            if (sortField === 'price') {
                aVal = parseFloat(aVal) || 0;
                bVal = parseFloat(bVal) || 0;
            }
            
            if (sortOrder === 'asc') {
                return aVal > bVal ? 1 : -1;
            } else {
                return aVal < bVal ? 1 : -1;
            }
        });
    } else {
        // Reset to original order
        filteredProducts = filteredProducts.sort((a, b) => a.id - b.id);
    }
    
    // Reset to page 1 and display
    displayProducts(1);
}

// Update sort icons
function updateSortIcons() {
    document.querySelectorAll('.sort-icon').forEach(icon => {
        icon.textContent = '↕';
        icon.style.opacity = '0.5';
    });
    
    if (sortField === 'title') {
        const icon = document.querySelector('#titleHeader .sort-icon');
        if (icon) {
            icon.textContent = sortOrder === 'asc' ? '↑' : '↓';
            icon.style.opacity = '1';
        }
    } else if (sortField === 'price') {
        const icon = document.querySelector('#priceHeader .sort-icon');
        if (icon) {
            icon.textContent = sortOrder === 'asc' ? '↑' : '↓';
            icon.style.opacity = '1';
        }
    }
}

// Export to CSV
function exportToCSV() {
    if (filteredProducts.length === 0) {
        alert('Không có dữ liệu để xuất!');
        return;
    }

    const headers = ['ID', 'Tên sản phẩm', 'Giá', 'Danh mục', 'Mô tả'];
    const rows = filteredProducts.map(product => [
        product.id,
        `"${product.title.replace(/"/g, '""')}"`,
        product.price,
        `"${(product.category?.name || 'N/A').replace(/"/g, '""')}"`,
        `"${(product.description || 'Không có mô tả').replace(/"/g, '""')}"`
    ]);

    // Create CSV content
    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
    ].join('\n');

    // Add BOM for UTF-8 encoding (support for Vietnamese characters)
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });

    // Create download link
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `products_${new Date().getTime()}.csv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Show product detail modal
function showProductModal(product) {
    if (!product) return;
    
    currentEditProduct = { ...product };
    
    // Populate view mode
    const imageUrl = product.images && product.images[0] ? product.images[0] : 'https://via.placeholder.com/300';
    
    const detailImage = document.getElementById('detailImage');
    if (detailImage) {
        detailImage.src = imageUrl;
        detailImage.onerror = function() { this.src = 'https://via.placeholder.com/300'; };
    }
    
    const detailId = document.getElementById('detailId');
    if (detailId) detailId.textContent = `#${product.id}`;
    
    const detailTitle = document.getElementById('detailTitle');
    if (detailTitle) detailTitle.textContent = product.title;
    
    const detailPrice = document.getElementById('detailPrice');
    if (detailPrice) detailPrice.textContent = `$${product.price}`;
    
    const detailCategory = document.getElementById('detailCategory');
    if (detailCategory) detailCategory.textContent = product.category?.name || 'N/A';
    
    const detailDescription = document.getElementById('detailDescription');
    if (detailDescription) detailDescription.textContent = product.description || 'Không có mô tả';
    
    // Reset modal to view mode
    resetModalMode();
    
    // Show modal
    const modal = document.getElementById('productModal');
    if (modal) modal.classList.add('active');
}

// Close modal
function closeProductModal() {
    const modal = document.getElementById('productModal');
    if (modal) modal.classList.remove('active');
    
    const modalSuccess = document.getElementById('modalSuccess');
    if (modalSuccess) modalSuccess.classList.remove('active');
    
    const modalError = document.getElementById('modalError');
    if (modalError) modalError.classList.remove('active');
    
    currentEditProduct = null;
}

// Reset modal to view mode
function resetModalMode() {
    const viewMode = document.getElementById('modalViewMode');
    const editMode = document.getElementById('modalEditMode');
    const editBtn = document.getElementById('modalEditBtn');
    const saveBtn = document.getElementById('modalSaveBtn');
    
    if (viewMode) viewMode.style.display = 'block';
    if (editMode) editMode.style.display = 'none';
    if (editBtn) editBtn.style.display = 'block';
    if (saveBtn) saveBtn.style.display = 'none';
}

// Enter edit mode
function enterEditMode() {
    if (!currentEditProduct) return;
    
    const editTitle = document.getElementById('editTitle');
    const editPrice = document.getElementById('editPrice');
    const editDescription = document.getElementById('editDescription');
    
    if (editTitle) editTitle.value = currentEditProduct.title;
    if (editPrice) editPrice.value = currentEditProduct.price;
    if (editDescription) editDescription.value = currentEditProduct.description || '';
    
    const viewMode = document.getElementById('modalViewMode');
    const editMode = document.getElementById('modalEditMode');
    const editBtn = document.getElementById('modalEditBtn');
    const saveBtn = document.getElementById('modalSaveBtn');
    
    if (viewMode) viewMode.style.display = 'none';
    if (editMode) editMode.style.display = 'block';
    if (editBtn) editBtn.style.display = 'none';
    if (saveBtn) saveBtn.style.display = 'block';
}

// Save product changes via API
async function saveProductChanges() {
    if (!currentEditProduct) return;
    
    const title = document.getElementById('editTitle').value.trim();
    const price = parseFloat(document.getElementById('editPrice').value);
    const description = document.getElementById('editDescription').value.trim();
    
    // Validation
    if (!title) {
        showModalError('Tên sản phẩm không được để trống!');
        return;
    }
    if (isNaN(price) || price < 0) {
        showModalError('Giá phải là số dương!');
        return;
    }
    
    // Show loading
    document.getElementById('modalLoading').classList.add('active');
    
    try {
        const response = await fetch(`${API_URL}/${currentEditProduct.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                title: title,
                price: price,
                description: description
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const updatedProduct = await response.json();
        
        // Update local data
        const index = allProducts.findIndex(p => p.id === currentEditProduct.id);
        if (index !== -1) {
            allProducts[index] = updatedProduct;
            
            // Update filtered products
            const filteredIndex = filteredProducts.findIndex(p => p.id === currentEditProduct.id);
            if (filteredIndex !== -1) {
                filteredProducts[filteredIndex] = updatedProduct;
            }
        }
        
        // Update statistics
        updateStatistics();
        
        // Refresh display
        displayProducts(currentPage);
        
        // Show success and reset modal
        document.getElementById('modalLoading').classList.remove('active');
        showModalSuccess('✅ Cập nhật sản phẩm thành công!');
        
        setTimeout(() => {
            resetModalMode();
            showProductModal(updatedProduct);
        }, 1500);
        
    } catch (error) {
        console.error('Error updating product:', error);
        document.getElementById('modalLoading').classList.remove('active');
        showModalError('❌ Lỗi: ' + error.message);
    }
}

// Show success message in modal
function showModalSuccess(message) {
    const successDiv = document.getElementById('modalSuccess');
    if (successDiv) {
        successDiv.textContent = message;
        successDiv.classList.add('active');
        
        setTimeout(() => {
            successDiv.classList.remove('active');
        }, 3000);
    }
}

// Show error message in modal
function showModalError(message) {
    const errorDiv = document.getElementById('modalError');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.classList.add('active');
        
        setTimeout(() => {
            errorDiv.classList.remove('active');
        }, 3000);
    }
}

// Open create modal
function openCreateModal() {
    // Reset form
    document.getElementById('createTitle').value = '';
    document.getElementById('createPrice').value = '';
    document.getElementById('createDescription').value = '';
    document.getElementById('createImageUrl').value = '';
    document.getElementById('createCategoryId').value = '1';
    
    // Clear messages
    const createSuccess = document.getElementById('createSuccess');
    const createError = document.getElementById('createError');
    if (createSuccess) createSuccess.classList.remove('active');
    if (createError) createError.classList.remove('active');
    
    // Show modal
    const createModal = document.getElementById('createModal');
    if (createModal) createModal.classList.add('active');
}

// Close create modal
function closeCreateModal() {
    const createModal = document.getElementById('createModal');
    if (createModal) createModal.classList.remove('active');
}

// Show create success message
function showCreateSuccess(message) {
    const successDiv = document.getElementById('createSuccess');
    if (successDiv) {
        successDiv.textContent = message;
        successDiv.classList.add('active');
        
        setTimeout(() => {
            successDiv.classList.remove('active');
        }, 3000);
    }
}

// Show create error message
function showCreateError(message) {
    const errorDiv = document.getElementById('createError');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.classList.add('active');
        
        setTimeout(() => {
            errorDiv.classList.remove('active');
        }, 3000);
    }
}

// Create product via API
async function createProduct() {
    const title = document.getElementById('createTitle').value.trim();
    const price = parseFloat(document.getElementById('createPrice').value);
    const description = document.getElementById('createDescription').value.trim();
    const imageUrl = document.getElementById('createImageUrl').value.trim();
    const categoryId = parseInt(document.getElementById('createCategoryId').value);
    
    // Validation
    if (!title) {
        showCreateError('❌ Tên sản phẩm không được để trống!');
        return;
    }
    if (isNaN(price) || price < 0) {
        showCreateError('❌ Giá phải là số dương!');
        return;
    }
    if (isNaN(categoryId)) {
        showCreateError('❌ ID danh mục không hợp lệ!');
        return;
    }
    
    // Show loading
    const createLoading = document.getElementById('createLoading');
    const createFormContainer = document.getElementById('createFormContainer');
    if (createLoading) createLoading.classList.add('active');
    if (createFormContainer) createFormContainer.style.display = 'none';
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                title: title,
                price: price,
                description: description,
                categoryId: categoryId,
                images: imageUrl ? [imageUrl] : []
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const newProduct = await response.json();
        
        // Add to local data
        allProducts.unshift(newProduct);
        filteredProducts.unshift(newProduct);
        
        // Update statistics
        updateStatistics();
        
        // Reset pagination
        currentPage = 1;
        displayProducts(1);
        
        // Show success
        if (createLoading) createLoading.classList.remove('active');
        if (createFormContainer) createFormContainer.style.display = 'block';
        
        showCreateSuccess(`✅ Tạo sản phẩm "${title}" thành công!`);
        
        // Close modal after 1.5s
        setTimeout(() => {
            closeCreateModal();
        }, 1500);
        
    } catch (error) {
        console.error('Error creating product:', error);
        if (createLoading) createLoading.classList.remove('active');
        if (createFormContainer) createFormContainer.style.display = 'block';
        showCreateError('❌ Lỗi: ' + error.message);
    }
}

// Load products when page loads
window.addEventListener('load', () => {
    fetchProducts();
    
    // Add search input listener
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', (e) => {
        searchProducts(e.target.value);
    });
    
    // Add items per page buttons listener
    document.querySelectorAll('.btn-items').forEach(btn => {
        btn.addEventListener('click', function() {
            itemsPerPage = parseInt(this.dataset.items);
            
            // Update active button
            document.querySelectorAll('.btn-items').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Reset to page 1 with new items per page
            currentPage = 1;
            displayProducts(1);
        });
    });
    
    // Add sort headers listener
    document.getElementById('titleHeader').addEventListener('click', () => sortProducts('title'));
    document.getElementById('priceHeader').addEventListener('click', () => sortProducts('price'));
    
    // Add export button listener
    document.getElementById('exportBtn').addEventListener('click', exportToCSV);
    
    // Modal event listeners - with null checks
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const modalCancelBtn = document.getElementById('modalCancelBtn');
    const modalEditBtn = document.getElementById('modalEditBtn');
    const modalSaveBtn = document.getElementById('modalSaveBtn');
    const productModal = document.getElementById('productModal');
    
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeProductModal);
    if (modalCancelBtn) modalCancelBtn.addEventListener('click', closeProductModal);
    if (modalEditBtn) modalEditBtn.addEventListener('click', enterEditMode);
    if (modalSaveBtn) modalSaveBtn.addEventListener('click', saveProductChanges);
    
    // Close modal when clicking overlay
    if (productModal) {
        productModal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeProductModal();
            }
        });
    }
    
    // Create modal event listeners
    const createBtn = document.getElementById('createBtn');
    const createCloseBtn = document.getElementById('createCloseBtn');
    const createCancelBtn = document.getElementById('createCancelBtn');
    const createSaveBtn = document.getElementById('createSaveBtn');
    const createModal = document.getElementById('createModal');
    
    if (createBtn) createBtn.addEventListener('click', openCreateModal);
    if (createCloseBtn) createCloseBtn.addEventListener('click', closeCreateModal);
    if (createCancelBtn) createCancelBtn.addEventListener('click', closeCreateModal);
    if (createSaveBtn) createSaveBtn.addEventListener('click', createProduct);
    
    // Close create modal when clicking overlay
    if (createModal) {
        createModal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeCreateModal();
            }
        });
    }
});
