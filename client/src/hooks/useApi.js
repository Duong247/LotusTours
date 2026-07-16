import { useEffect, useState } from "react";
import parseApiResponse from "../utils/apiResponse";

export default function useApi(path, initialData = null) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetch(path, { signal: controller.signal })
      .then(async (response) => {
        const result = await parseApiResponse(response);
        if (!response.ok)
          throw new Error(result.message || "Không thể tải dữ liệu");
        return result;
      })
      .then((result) => {
        if (active) setData(result.data);
      })
      .catch((err) => {
        if (active && err.name !== "AbortError") setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [path]);

  return { data, loading, error };
}
