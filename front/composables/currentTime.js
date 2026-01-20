import { onMounted, ref } from 'vue';

export default function useCurrentTime() {
  const currentTime = ref(new Date());

  const updateTime = () => {
    currentTime.value = new Date();
  };

  onMounted(() => {
    setInterval(updateTime, 1000);
  });

  // currentTime.setHours(currentTime.getHours() + 2);

  return { currentTime };
}

export function getDisplayTime(
  value,
  options = {
    hour: '2-digit',
    minute: '2-digit',
    // second: '0-digit',
    hour12: false,
  }
) {
  return new Date(value).toLocaleTimeString('en-GB', options);
}

export function getFormatedDate(value) {
  //ex Wednesday, December 11, 2024
  const options = {
    weekday: 'sort',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };
  return new Date(value).toLocaleDateString('en-US', options);
}

export function getDateTime(value) {
  //this function just pass thw timestamp from the
  // database and make them on current timestamp
  //? for the momment keep it simple
  return new Date(value);
}

export function isPreviousMoment(value) {
  const { currentTime } = useCurrentTime();
  if (value < currentTime.value) {
    return true;
  }
  return false;
}

export function isFollowingMoment(value) {
  const { currentTime } = useCurrentTime();
  if (value > currentTime.value) {
    return true;
  }
  return false;
}

export function sameDay(d1, d2) {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}
