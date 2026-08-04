<template>
  <q-footer class="q-pa-md text-white footer-container" style="background-color: #053a6b">
    <div class="row q-col-gutter-md items-center justify-between footer-content">
      <!-- Left: Logo and Info -->
      <div class="col-12 col-md-6 row items-center footer-left">
        <img src="../assets/logo.png" alt="DOST Logo" width="60" class="q-mr-md footer-logo" />
        <div class="column footer-text">
          <div class="text-weight-medium footer-title">Department of Science and Technology</div>
          <div class="text-caption footer-subtitle">METALS INDUSTRY RESEARCH AND DEVELOPMENT CENTER
          </div>
          <div class="text-caption q-mt-xs footer-copyright" style="color: #828282">All Rights Reserved 2026</div>
        </div>
      </div>

      <!-- Right: Nav + Social -->
      <div class="col-12 col-md-6 column items-end footer-right">
        <div class="row q-gutter-md q-mb-sm footer-nav">
          <q-btn
            flat
            label="MIRDC-website"
            class="text-white text-capitalize"
            size="md"
            type="a"
            href="https://mirdc.dost.gov.ph"
            target="_blank"
          />
          <q-btn
            flat
            label="Contact"
            class="text-white text-capitalize"
            size="md"
            type="a"
            href="https://mirdc.dost.gov.ph/contact-us/"
            target="_blank"
          />
          <q-btn
            flat
            label="Product and Service"
            class="text-white text-capitalize"
            size="md"
            type="a"
            href="https://mirdc.dost.gov.ph/services/"
            target="_blank"
          />
          <q-btn
            flat
            label="Privacy Notice"
            class="text-white text-capitalize"
            size="md"
            type="a"
            href="https://mirdc.dost.gov.ph/compliance-and-transparency-corner/"
            target="_blank"
          />
        </div>
        <div class="row q-gutter-lg q-mr-lg">
          <q-icon name="smart_display" size="20px" class="cursor-pointer"  />
          <q-icon name="language" size="20px" class="cursor-pointer" />
          <q-icon name="facebook" size="20px" class="cursor-pointer" />
        </div>
      </div>
    </div>
  </q-footer>
</template>

<script>
export default {
  name: 'MirdcFooter',
}
</script>

<style scoped>
  /* dito lang yan */
/* Footer Styles */
.footer-container {
  padding: 1px;
}

.footer-content {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
}

.footer-logo {
  width: 70px;
  height: auto;
}

/* Responsive Styles */
@media (max-width: 1024px) {
  .footer-nav {
    flex-wrap: wrap;
    gap: 8px;
  }

  .footer-nav .q-btn {
    font-size: 0.75rem;
  }
}

/* Hide footer on mobile/handheld devices (phones and tablets) to save screen space */
@media (max-width: 1024px) {
  .footer-container {
    display: none !important;
  }
}

/* Keep original styles for reference (no longer used due to display: none) */
@media (max-width: 768px) {
  .footer-container {
    padding: 20px 16px;
  }

  .footer-content {
    flex-direction: column;
    gap: 24px;
  }

  .footer-left {
    justify-content: center;
    text-align: center;
    margin-bottom: 0;
  }

  .footer-logo {
    width: 50px;
    margin-bottom: 12px;
  }

  .footer-text {
    align-items: center;
  }

  .footer-right {
    align-items: center !important;
    margin: 0 !important;
  }

  .footer-nav {
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    margin-bottom: 16px;
  }

  .footer-nav .q-btn {
    font-size: 0.7rem;
    padding: 4px 8px;
  }

  .footer-title {
    font-size: 0.8rem;
  }

  .footer-subtitle {
    font-size: 0.55rem;
  }
}

@media (max-width: 600px) {
  .footer-container {
    padding: 160x 12px;
  }

  .footer-logo {
    width: 40px;
    margin-right: 8px;
    margin-bottom: 8px;
  }

  .footer-title {
    font-size: 0.8rem;
  }

  .footer-subtitle {
    font-size: 0.7rem;
  }

  .footer-copyright {
    font-size: 0.65rem;
  }

  .footer-nav .q-btn {
    font-size: 0.65rem;
    padding: 2px 6px;
  }

  .q-icon {
    font-size: 16px;
  }
}
</style>
