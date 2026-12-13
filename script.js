// เก็บรายการสินค้าในตะกร้า
const cartItems = [];

const cartCount = document.getElementById('cartCount');
const cartItemsBox = document.getElementById('cartItems');
const totalBox = document.getElementById('total');
const cartPanel = document.getElementById('cart');
const pageShade = document.getElementById('shade');

// แสดงข้อมูลตะกร้าสินค้า
function renderCart() {
  const itemCount = cartItems.reduce(
    (sum, item) => sum + item.qty, 0
  );

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.qty, 0
  );

  cartCount.textContent = itemCount;
  totalBox.textContent =
    totalPrice.toLocaleString('th-TH') + ' บาท';

  if (cartItems.length === 0) {
    cartItemsBox.innerHTML =
      '<p class="empty-cart">ยังไม่มีสินค้าในตะกร้า</p>';
    return;
  }

  cartItemsBox.innerHTML = cartItems.map((item, index) => `
    <div class="cart-line">
      <div>
        <strong>${item.name}</strong>
        <small>${item.price} บาท × ${item.qty}</small>
      </div>

      <button class="remove-button"
        type="button"
        data-remove="${index}">
        ลบ
      </button>
    </div>
  `).join('');

  // ปุ่มลบสินค้า
  cartItemsBox.querySelectorAll('[data-remove]').forEach(button => {
    button.addEventListener('click', () => {
      cartItems.splice(Number(button.dataset.remove), 1);
      renderCart();
    });
  });
}

// เพิ่มสินค้าลงตะกร้า
document.querySelectorAll('.add-button').forEach(button => {

  button.addEventListener('click', () => {

    const name = button.dataset.name;
    const price = Number(button.dataset.price);

    const existingItem = cartItems.find(
      item => item.name === name
    );

    if (existingItem) {
      existingItem.qty += 1;
    } else {
      cartItems.push({
        name: name,
        price: price,
        qty: 1
      });
    }

    renderCart();

    const originalText = '🛒 หยิบใส่ตะกร้า';

    button.textContent = '✓ เพิ่มแล้ว';

    setTimeout(() => {
      button.textContent = originalText;
    }, 800);

  });

});

// เปิดตะกร้าสินค้า
function openCart() {
  cartPanel.classList.add('open');
  pageShade.classList.add('open');
}

// ปิดตะกร้าสินค้า
function closeCart() {
  cartPanel.classList.remove('open');
  pageShade.classList.remove('open');
}

document.getElementById('openCart')
  .addEventListener('click', openCart);

document.getElementById('closeCart')
  .addEventListener('click', closeCart);

pageShade.addEventListener('click', closeCart);

// กรองสินค้าตามฤดูกาล
document.querySelectorAll('.season-card').forEach(button => {

  button.addEventListener('click', () => {

    document.querySelectorAll('.season-card').forEach(card => {
      card.classList.remove('active');
    });

    button.classList.add('active');

    let visibleCount = 0;

    document.querySelectorAll('.product-card').forEach(product => {

      const shouldShow =
        button.dataset.season === 'all' ||
        product.dataset.season === button.dataset.season;

      product.hidden = !shouldShow;

      if (shouldShow) {
        visibleCount++;
      }

    });

    document.getElementById('emptyMessage').hidden =
      visibleCount !== 0;

    document.getElementById('products').scrollIntoView({
      behavior: 'smooth'
    });

  });

});

// ดูสินค้าทั้งหมด
document.getElementById('showAll').addEventListener('click', () => {

  document.querySelector('[data-season="all"]').click();

});

// ยืนยันคำสั่งซื้อ
document.getElementById('checkout').addEventListener('click', () => {

  if (cartItems.length === 0) {
    alert('กรุณาเลือกสินค้าก่อนยืนยันคำสั่งซื้อ');
    return;
  }

  const orderSummary = cartItems
    .map(item =>
      `${item.name} จำนวน ${item.qty} รายการ`
    )
    .join('\n');

  alert(
    'สรุปรายการสั่งซื้อ\n' +
    orderSummary +
    '\n\n' +
    totalBox.textContent +
    '\n\nนี่เป็นตัวอย่างเว็บไซต์ กรุณาติดต่อร้านเพื่อยืนยันคำสั่งซื้อ'
  );

});

// เริ่มต้นแสดงตะกร้าว่าง
renderCart();

// ===== ระบบแบนเนอร์ภาพเลื่อน =====

let slideIndex = 0;

const slides = document.querySelectorAll(".slider .slide");
const dots = document.querySelectorAll(".slider .dot");

// แสดงภาพตามลำดับ
function showSlide(index) {

    if (slides.length === 0) return;

    slideIndex = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
        slide.classList.toggle("active", i === slideIndex);
    });

    dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === slideIndex);
    });
}

// ปุ่มเลื่อนภาพ
function changeSlide(step) {
    showSlide(slideIndex + step);
}

// กดจุดเลือกภาพ
function currentSlide(index) {
    showSlide(index);
}

// เริ่มต้นแสดงภาพแรก
showSlide(0);

// เลื่อนภาพอัตโนมัติทุก 5 วินาที
setInterval(() => {
    changeSlide(1);
}, 5000);


// ปุ่มเลื่อนซ้ายและขวา
function changeSlide(step) {
    slideIndex += step;
    showSlide(slideIndex);
}

// กดจุดเลือกภาพ
function currentSlide(index) {
    slideIndex = index;
    showSlide(slideIndex);
}

// เริ่มต้นแสดงภาพแรก
showSlide(0);

// เลื่อนภาพอัตโนมัติทุก 5 วินาที
setInterval(() => {
    changeSlide(1);
}, 5000);


const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');

if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', function () {
        mainNav.classList.toggle('show');

        const isOpen = mainNav.classList.contains('show');
        menuToggle.textContent = isOpen ? '✕' : '☰';
        menuToggle.setAttribute('aria-expanded', isOpen);
    });

    mainNav.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
            mainNav.classList.remove('show');
            menuToggle.textContent = '☰';
            menuToggle.setAttribute('aria-expanded', 'false');
        });
    });
}


