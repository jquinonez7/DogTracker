import defaultDogData from "./defaultDogData";

const defaultDog = { uri: defaultDogData };

export const dogImage = (dog) => (dog?.avatar_url ? { uri: dog.avatar_url } : defaultDog);

export function ageText(dob) {
  if (!dob) return null;
  const [year, month, day] = dob.split("-").map(Number);
  const now = new Date();
  let months = (now.getFullYear() - year) * 12 + (now.getMonth() + 1 - month);
  if (now.getDate() < day) months -= 1;
  if (months < 12) return `${Math.max(months, 0)} mo`;
  const years = Math.floor(months / 12);
  return `${years} ${years === 1 ? "yr" : "yrs"}`;
}
