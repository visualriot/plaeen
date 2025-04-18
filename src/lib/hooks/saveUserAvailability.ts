interface Hour {
  hour: number;
  state: string;
}

interface CalendarData {
  [day: string]: {
    [hour: string]: string;
  };
}

export async function saveUserAvailability(userId: string, weekKey: string) {
  try {
    const calendarData: CalendarData = JSON.parse(
      localStorage.getItem(`dayHours-${weekKey}`) || "{}"
    );

    // Check if calendarData is empty
    if (Object.keys(calendarData).length === 0) {
      console.error("No calendar data found in localStorage");
      return;
    }

    // Transform the data to match the Prisma schema
    const transformedData: { [day: string]: Hour[] } = Object.entries(
      calendarData
    ).reduce((acc, [day, hours]) => {
      acc[day] = Object.entries(hours).map(([hour, state]) => ({
        hour: parseInt(hour, 10),
        state: state as string,
      }));
      return acc;
    }, {} as { [day: string]: Hour[] });

    // const response = await fetch(`/api/save-user-calendar`, {
    const response = await fetch(`/api/user/${userId}/calendar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, calendarData: transformedData }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Fetch response error:", errorText);
      throw new Error(`Failed to save calendar data: ${response.statusText}`);
    }
  } catch (err) {
    console.error("Error saving calendar data:", err);
  }
}
