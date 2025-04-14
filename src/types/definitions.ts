// This file contains type definitions for your data.
// It describes the shape of the data, and what data type each property should accept.

export type User = {
  id: string;
  name: string | undefined | null;
  email: string;
  password: string;
  image?: string | null;
};
