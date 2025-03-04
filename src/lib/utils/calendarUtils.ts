interface DayHours {
  [hour: string]: string;
}

interface WeekData {
  [day: string]: DayHours;
}

export const getStructuredCalendarData = (weekKey: string): any[] => {
  const rawData: WeekData = JSON.parse(
    localStorage.getItem(`dayHours-${weekKey}`) || "{}"
  );
  const structuredData: any[] = [];

  for (const [day, hours] of Object.entries(rawData)) {
    for (const [hour, state] of Object.entries(hours)) {
      structuredData.push({
        day,
        hour: parseInt(hour, 10),
        status: state,
      });
    }
  }

  return structuredData;
};
