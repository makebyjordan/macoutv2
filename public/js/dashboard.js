import {
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  fetchTestimonials,
  createTestimonial,
  deleteTestimonial,
} from './api.js';

const productForm = document.getElementById('productForm');
const productTableBody = document.querySelector('#productTable tbody');
const productStatus = document.getElementById('productStatus');
const resetProductBtn = document.getElementById('resetProduct');

const testimonialForm = document.getElementById('testimonialForm');
const testimonialList = document.getElementById('testimonialList');
const testimonialStatus = document.getElementById('testimonialStatus');

let editingProductId = null;
let products = [];
let testimonials = [];

const currency = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
});

function showStatus(element, message, type = 'info') {
  if (!element) return;
  element.style.display = 'block';
  element.textContent = message;
  element.style.color = type === 'error' ? '#fecdd3' : 'var(--primary)';
  element.style.borderColor = type === 'error' ? 'rgba(248,113,113,.4)' : 'rgba(56,189,248,.3)';
  setTimeout(() => {
    element.style.display = 'none';
  }, 3000);
}

function renderProducts(list) {
  if (!productTableBody) return;
  productTableBody.innerHTML = list
    .map(
      (product) => `
      <tr>
        <td>
          <strong>${product.name}</strong>
          <p style="margin:0;color:var(--muted);font-size:0.9rem">${product.description}</p>
        </td>
        <td>${currency.format(product.price)}</td>
        <td>${new Date(product.updatedAt).toLocaleDateString('es-ES')}</td>
        <td>
          <div class="actions" style="justify-content:flex-end">
            <button class="edit" data-id="${product.id}">Editar</button>
            <button class="delete" data-id="${product.id}">Eliminar</button>
          </div>
        </td>
      </tr>
    `
    )
    .join('');
}

function renderTestimonials(list) {
  if (!testimonialList) return;
  testimonialList.innerHTML = list
    .map(
      (testimonial) => `
      <article class="card testimonial">
        <div class="author">
          <img class="avatar" src="${testimonial.avatar}" alt="${testimonial.name}" />
          <div>
            <strong>${testimonial.name}</strong>
            <p style="margin:0;color:var(--muted)">★ ${testimonial.stars}/5</p>
          </div>
        </div>
        <p style="margin:0 0 1rem">${testimonial.review}</p>
        <div class="actions" style="justify-content:flex-end">
          <button class="delete" data-id="${testimonial.id}">Eliminar</button>
        </div>
      </article>
    `
    )
    .join('');
}

function fillProductForm(product) {
  productForm.name.value = product.name;
  productForm.price.value = product.price;
  productForm.image.value = product.image;
  productForm.buyLink.value = product.buyLink;
  productForm.description.value = product.description;
  productForm.id.value = product.id;
  editingProductId = product.id;
}

function resetProductForm() {
  productForm.reset();
  productForm.id.value = '';
  editingProductId = null;
}

productTableBody?.addEventListener('click', async (event) => {
  const target = event.target.closest('button');
  if (!target) return;
  const { id } = target.dataset;

  if (target.classList.contains('edit')) {
    const product = products.find((item) => item.id === id);
    if (product) fillProductForm(product);
    return;
  }

  if (target.classList.contains('delete')) {
    if (!confirm('¿Eliminar este producto?')) return;
    try {
      await deleteProduct(id);
      products = products.filter((item) => item.id !== id);
      renderProducts(products);
      showStatus(productStatus, 'Producto eliminado');
    } catch (error) {
      showStatus(productStatus, error.message, 'error');
    }
  }
});

productForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(productForm);
  const payload = Object.fromEntries(formData.entries());
  payload.price = Number(payload.price ?? 0);

  try {
    if (editingProductId) {
      const updated = await updateProduct(editingProductId, payload);
      products = products.map((item) => (item.id === editingProductId ? updated : item));
      showStatus(productStatus, 'Producto actualizado');
    } else {
      const created = await createProduct(payload);
      products = [created, ...products];
      showStatus(productStatus, 'Producto creado');
    }
    renderProducts(products);
    resetProductForm();
  } catch (error) {
    showStatus(productStatus, error.message, 'error');
  }
});

resetProductBtn?.addEventListener('click', () => {
  resetProductForm();
});

testimonialList?.addEventListener('click', async (event) => {
  const target = event.target.closest('button.delete');
  if (!target) return;
  const { id } = target.dataset;
  if (!confirm('¿Eliminar este testimonio?')) return;
  try {
    await deleteTestimonial(id);
    testimonials = testimonials.filter((item) => item.id !== id);
    renderTestimonials(testimonials);
    showStatus(testimonialStatus, 'Testimonio eliminado');
  } catch (error) {
    showStatus(testimonialStatus, error.message, 'error');
  }
});

testimonialForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(testimonialForm);
  const payload = Object.fromEntries(formData.entries());
  payload.stars = Number(payload.stars ?? 5);

  try {
    const created = await createTestimonial(payload);
    testimonials = [created, ...testimonials];
    renderTestimonials(testimonials);
    testimonialForm.reset();
    showStatus(testimonialStatus, 'Testimonio creado');
  } catch (error) {
    showStatus(testimonialStatus, error.message, 'error');
  }
});

async function bootstrap() {
  try {
    products = await fetchProducts();
    renderProducts(products);
  } catch (error) {
    showStatus(productStatus, error.message, 'error');
  }

  try {
    testimonials = await fetchTestimonials();
    renderTestimonials(testimonials);
  } catch (error) {
    showStatus(testimonialStatus, error.message, 'error');
  }
}

bootstrap();
