<template>
  <NuxtLayout name="dashboard">
    <div>
      <div v-if="dateError" class="error-container">
        <div class="error-message">
          <div class="custom__font_xl_sb text-error">Invalid Date Format</div>
          <div class="custom__font_l_n text-error">{{ dateError }}</div>
          <div class="format-help custom__font_m_n">
            Expected format: <strong>/results/[company_id]/ddmmyyyy</strong>
            <br />
            Example: <strong>/results/123/21102025</strong> for October 21, 2025
            <br />
            <small
              >Note: Only dates between 2000 and
              {{ new Date().getFullYear() + 10 }} are allowed</small
            >
          </div>
          <div class="error-actions">
            <v-btn
              color="primary"
              @click="navigateTo('/results')"
              class="back-button"
            >
              ← Back to Results
            </v-btn>
          </div>
        </div>
      </div>

      <div v-else class="results-container">
        <ResultsDaily :formatted-date="formattedDate" :company-id="companyId" />
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useAuthStore } from '../../../store/auth';
import { useSettlementStore } from '../../../store/settlement';

// Apply middleware to this page only
// @ts-ignore - definePageMeta is auto-imported by Nuxt 3
definePageMeta({
  middleware: 'results-access',
});

const authStore = useAuthStore();
const settlementStore = useSettlementStore();
// @ts-ignore - useRoute is auto-imported by Nuxt 3
const route = useRoute();

const dateError = ref<string | null>(null);

// Validate and format date from ddmmyyyy to dd-mm-yyyy
const date = computed(() => {
  const raw = String(route?.params?.date ?? '');

  // Reset error
  dateError.value = null;

  // Check if the parameter exists
  if (!raw || raw === 'undefined') {
    dateError.value = 'Date parameter is required';
    return null;
  }

  // Validate format - must be exactly 8 digits
  const dateRegex = /^\d{8}$/;
  if (!dateRegex.test(raw)) {
    dateError.value =
      'Date must be in ddmmyyyy format (exactly 8 digits, no letters or special characters)';
    return null;
  }

  // Extract day, month, year
  const day = raw.slice(0, 2);
  const month = raw.slice(2, 4);
  const year = raw.slice(4, 8);

  // Convert to numbers
  const dayNum = parseInt(day, 10);
  const monthNum = parseInt(month, 10);
  const yearNum = parseInt(year, 10);

  // Validate basic ranges
  if (dayNum < 1 || dayNum > 31) {
    dateError.value = 'Invalid day. Day must be between 01 and 31';
    return null;
  }

  if (monthNum < 1 || monthNum > 12) {
    dateError.value = 'Invalid month. Month must be between 01 and 12';
    return null;
  }

  // Validate year range
  const currentYear = new Date().getFullYear();
  if (yearNum < 2000 || yearNum > currentYear + 10) {
    dateError.value = `Invalid year. Year must be between 2000 and ${
      currentYear + 10
    }`;
    return null;
  }

  // Create date object and validate it exists (handles leap years, month lengths, etc.)
  const dateObj = new Date(yearNum, monthNum - 1, dayNum);

  // Check if the date is valid by comparing the components
  // This catches invalid dates like 31/02/2024, 29/02/2023, etc.
  if (
    dateObj.getDate() !== dayNum ||
    dateObj.getMonth() !== monthNum - 1 ||
    dateObj.getFullYear() !== yearNum
  ) {
    dateError.value =
      'Invalid date. Please check the day/month combination (e.g., February 30th does not exist)';
    return null;
  }

  // Additional check: ensure date is not in the future beyond reasonable limits
  const today = new Date();
  const maxFutureDate = new Date(
    today.getFullYear() + 1,
    today.getMonth(),
    today.getDate()
  );

  if (dateObj > maxFutureDate) {
    dateError.value = 'Date cannot be more than 1 year in the future';
    return null;
  }

  return `${day}-${month}-${year}`;
});

// Formatted date for display
const formattedDate = computed(() => {
  return date.value || 'Invalid Date';
});

const companyId = Number(route?.params?.cmp_id ?? -1);
</script>

<style scoped lang="scss">
@import '@/assets/styles/variables.scss';
.error-container {
  //   background: yellow;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  //   min-height: 400px;
  padding: 8rem;
}

.error-message {
  background-color: $primary-lighten;
  border-radius: 8px;
  padding: 2rem;
  max-width: 500px;
  text-align: center;
}

.error-message p {
  margin-bottom: 1rem;
  color: #666;
}

.format-help {
  background-color: #f9f9f9;
  padding: 1rem;
  border-radius: 4px;
  border-left: 4px solid #b00020;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
  padding: 2rem;
}

.loading-message {
  font-size: 1.1rem;
  color: #666;
}

.results-container {
  padding: 2rem;
}

.results-container h2 {
  margin-bottom: 2rem;
  color: #333;
}

.no-results {
  text-align: center;
  padding: 2rem;
  color: #666;
  font-style: italic;
}
</style>
