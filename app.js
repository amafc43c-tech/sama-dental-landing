/* عيادة سما — سكربت الصفحة
   - قائمة الموبايل
   - ظهور تدريجي للأقسام
   - التحقق من فورم الحجز وإرساله على واتساب
*/
(function () {
  'use strict';

  var CLINIC_WA = '201000000000'; // رقم واتساب العيادة (نموذجي)

  /* ---------- قائمة الموبايل ---------- */
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('nav');

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      toggle.setAttribute('aria-label', open ? 'فتح القائمة' : 'إغلاق القائمة');
      nav.classList.toggle('is-open', !open);
      document.body.classList.toggle('nav-open', !open);
    });

    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        document.body.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- ظهور تدريجي ---------- */
  var revealables = document.querySelectorAll(
    '.card, .quote, .steps, .why-list li, .section-head, .form'
  );

  if ('IntersectionObserver' in window && revealables.length) {
    revealables.forEach(function (el) { el.classList.add('reveal'); });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealables.forEach(function (el) { io.observe(el); });
  }

  /* ---------- فورم الحجز ---------- */
  var form = document.getElementById('bookingForm');
  if (!form) return;

  var note = document.getElementById('formNote');
  var phoneRe = /^01[0125][0-9]{8}$/;

  function setError(name, message) {
    var input = form.elements[name];
    var err = form.querySelector('.err[data-for="' + name + '"]');
    var field = input ? input.closest('.field') : null;
    if (field) field.classList.toggle('has-error', Boolean(message));
    if (err) err.textContent = message || '';
    if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
    return !message;
  }

  function validate() {
    var ok = true;
    var name = form.elements.name.value.trim();
    var phone = form.elements.phone.value.replace(/\s|-/g, '');
    var service = form.elements.service.value;
    var day = form.elements.day.value;

    if (name.length < 3) {
      ok = setError('name', 'اكتب اسمك بالكامل (3 حروف على الأقل)') && ok;
    } else {
      ok = setError('name', '') && ok;
    }

    if (!phoneRe.test(phone)) {
      ok = setError('phone', 'رقم مصري صحيح من 11 رقم، يبدأ بـ 010 أو 011 أو 012 أو 015') && ok;
    } else {
      ok = setError('phone', '') && ok;
    }

    if (!service) {
      ok = setError('service', 'اختار الخدمة المطلوبة') && ok;
    } else {
      ok = setError('service', '') && ok;
    }

    if (!day) {
      ok = setError('day', 'اختار اليوم اللي يناسبك') && ok;
    } else {
      ok = setError('day', '') && ok;
    }

    return ok;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    note.textContent = '';

    if (!validate()) {
      var firstError = form.querySelector('.has-error input, .has-error select');
      if (firstError) firstError.focus();
      return;
    }

    var data = {
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.replace(/\s|-/g, ''),
      service: form.elements.service.value,
      day: form.elements.day.value,
      note: form.elements.note.value.trim()
    };

    var lines = [
      'طلب حجز موعد — عيادة سما للأسنان',
      'الاسم: ' + data.name,
      'الموبايل: ' + data.phone,
      'الخدمة: ' + data.service,
      'اليوم المفضل: ' + data.day
    ];
    if (data.note) lines.push('ملاحظات: ' + data.note);

    var url = 'https://wa.me/' + CLINIC_WA + '?text=' + encodeURIComponent(lines.join('\n'));

    note.textContent = 'تمام يا ' + data.name.split(' ')[0] + '، بنجهزلك رسالة الواتساب…';
    window.open(url, '_blank', 'noopener');

    setTimeout(function () {
      note.textContent = 'لو الواتساب مفتحش، ابعتلنا على ' + '0100 000 0000';
    }, 1200);
  });

  /* تحقق أثناء الكتابة بعد أول محاولة */
  form.addEventListener('input', function (e) {
    var field = e.target.closest('.field');
    if (field && field.classList.contains('has-error')) validate();
  });

  /* ---------- السنة في الفوتر ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
