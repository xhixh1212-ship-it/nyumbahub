import { useQuery, useMutation, useQueryClient } from "react-query";
import api from "../utils/api";
import toast from "react-hot-toast";

export function useGet(key, url, options = {}) {
  return useQuery(Array.isArray(key) ? key : [key], () => api.get(url).then(r => r.data), options);
}

export function usePost(url, { onSuccess, invalidate, successMsg } = {}) {
  const qc = useQueryClient();
  return useMutation((data) => api.post(url, data).then(r => r.data), {
    onSuccess: (data) => {
      if (successMsg) toast.success(successMsg);
      if (invalidate) [].concat(invalidate).forEach(k => qc.invalidateQueries(k));
      if (onSuccess) onSuccess(data);
    },
    onError: (err) => toast.error(err.response?.data?.error || "Request failed"),
  });
}

export function usePut(url, { onSuccess, invalidate, successMsg } = {}) {
  const qc = useQueryClient();
  return useMutation(({ id, data }) => api.put(`${url}/${id}`, data).then(r => r.data), {
    onSuccess: (data) => {
      if (successMsg) toast.success(successMsg);
      if (invalidate) [].concat(invalidate).forEach(k => qc.invalidateQueries(k));
      if (onSuccess) onSuccess(data);
    },
    onError: (err) => toast.error(err.response?.data?.error || "Update failed"),
  });
}
