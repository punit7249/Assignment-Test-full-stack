import { formsApi } from "../../lib/api";
import { useCachedQuery } from "../../lib/cache";

export const useForms = () =>
  useCachedQuery("forms:list", {
    queryKey: ["forms"],
    queryFn: formsApi.getForms,
  });
