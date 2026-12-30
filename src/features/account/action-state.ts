export type AccountActionState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export const initialAccountActionState: AccountActionState = {
  status: "idle",
  message: "",
};
