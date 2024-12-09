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

    console.log("Raw calendar data from localStorage:", calendarData);

    // Check if calendarData is empty
    if (Object.keys(calendarData).length === 0) {
      console.log("No calendar data found in localStorage");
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

    console.log("Transformed calendar data:", transformedData);
    console.log("Transformed data for Prisma:", JSON.stringify(transformedData, null, 2));

    const response = await fetch(`/api/save-calendar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, calendarData: transformedData }),
    });

    console.log("Fetch response status:", response.status);
    console.log("Fetch response:", response);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Fetch response error:", errorText);
      throw new Error(`Failed to save calendar data: ${response.statusText}`);
    }

    console.log("Calendar data saved successfully");
  } catch (err) {
    console.error("Error saving calendar data:", err);
  }
}