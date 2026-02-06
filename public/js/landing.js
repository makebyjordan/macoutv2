import { fetchProducts, fetchTestimonials } from './api.js';

const productGrid = document.getElementById('productGrid');
const testimonialGrid = document.getElementById('testimonialGrid');
const sortSelect = document.getElementById('sortProducts');
const yearSpan = document.getElementById('year');

const currency = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
});

let products = [];

function renderProducts(list) {
  if (!productGrid) return;
  productGrid.innerHTML = list
    .map(
      (product) => `
      <article class="card">
        <img src="${product.image}" alt="${product.name}" loading="lazy" />
        <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem">
          <h3 style="margin:0">${product.name}</h3>
          <span class="price">${currency.format(product.price)}</span>
        </div>
        <p style="color:var(--muted); margin:0.75rem 0 1rem">${product.description}</p>
        <a class="button" href="${product.buyLink}" target="_blank" rel="noopener">Comprar</a>
      </article>
    `
    )
    .join('');
}

function sortProducts(list, mode) {
  const sorted = [...list];
  switch (mode) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    default:
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
  return sorted;
}

function renderTestimonials(list) {
  if (!testimonialGrid) return;
  testimonialGrid.innerHTML = list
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
        <p style="margin:0">${testimonial.review}</p>
      </article>
    `
    )
    .join('');
}

async function init() {
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  try {
    products = await fetchProducts();
    renderProducts(sortProducts(products, sortSelect?.value ?? 'recent'));
  } catch (error) {
    productGrid.innerHTML = `<div class="notice">${error.message}</div>`;
  }

  try {
    const testimonials = await fetchTestimonials();
    renderTestimonials(testimonials);
  } catch (error) {
    testimonialGrid.innerHTML = `<div class="notice">${error.message}</div>`;
  }
}

sortSelect?.addEventListener('change', (event) => {
  renderProducts(sortProducts(products, event.target.value));
});

init();
