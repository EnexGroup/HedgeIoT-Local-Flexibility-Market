<template>
  <BaseContainer title="Settings" class="d-flex justify-center py-5 px-4">
    <div class="h-100 w-100 d-flex flex-column">
      <div class="flex-grow-1 d-flex flex-column">
        <div class="p-5 custom__font_xl_sb text-primary">
          Market Defaults & Units
        </div>
        <div class="settings__defaultsContainer">
          <div
            v-for="(card, index) in settingsCards"
            :key="index"
            class="d-flex flex-column justify-center items-center text-primary settings__card"
          >
            <div class="custom__font_l_sb">{{ card.label }}</div>
            <div class="custom__font_l_n">{{ card.value }}</div>
          </div>
        </div>
      </div>
      <div class="flex-grow-1"></div>
    </div>
  </BaseContainer>
</template>

<script setup>
import { ref } from 'vue';

const settingsCards = ref([
  { label: 'Maximum Price', value: '500 €/MWh' },
  { label: 'Minimum Price', value: '-500 €/MWh' },
  { label: 'Price Unit', value: '€/MWh' },
  { label: 'Quantity Unit', value: 'kWh' },
  { label: 'Welfare Unit', value: '€' },
]);
</script>

<style lang="scss">
.settings__defaultsContainer {
  display: flex;
  justify-content: flex-start; /* Align items at the start */
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;

  @media (min-width: 1700px) {
    justify-content: flex-start; /* Align items at the start */
    flex-wrap: nowrap;

    .settings__card {
      flex: 0 0 auto; // Keep items in one row
      margin: 10px;
    }
  }

  @media (max-width: 1110px) {
    justify-content: flex-start; /* Ensure proper spacing between cards */
    flex-wrap: wrap; /* Allow wrapping to the next row */

    .settings__card {
      flex: 0 0 auto; /* Two cards per row with spacing */
      margin: 10px;
      box-sizing: border-box; /* Ensure proper sizing */
    }
  }

  @media (max-width: 830px) {
    flex-direction: column;
    gap: 20px;

    .settings__card {
      flex: 0 0 auto; /* Full width for smaller screens */
    }
  }
}
.settings__card {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  padding: 20px 30px;
  border-radius: 8px;
  background-color: #ffffff;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  width: 250px; /* Set a fixed width for all cards */

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
  }
}
</style>
