import {
  useGetAllJenisBerasQuery,
  useGetCreateJenisBerasMutation,
  useGetDeleteJenisBerasMutation,
} from "@/lib/api/jenisberasAPI";

export const useFetchJenisBeras = () => {
  const { data: fetchedData, isError, error, isLoading, refetch } = useGetAllJenisBerasQuery();
  const [createJenisBeras, { isLoading: isCreateLoading }] = useGetCreateJenisBerasMutation();
  const [deleteJenisBeras, { isLoading: isDeleteLoading }] = useGetDeleteJenisBerasMutation();

  return {
    fetchedData,
    isError,
    error,
    isLoading,
    refetchJenisBeras: refetch,
    createJenisBerasData: (body) => createJenisBeras(body),
    isCreateLoading,
    deleteJenisBerasData: (id) => deleteJenisBeras(id),
    isDeleteLoading,
  };
};
