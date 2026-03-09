import {
  useGetAllBerasQuery,
  useGetDetailBerasQuery,
  useGetUpdateBerasMutation,
  useGetDeleteBerasMutation,
  useGetCreateBerasMutation,
} from "@/lib/api/productApi";

export const useFetchBeras = () => {
  const { data: fetchedData, isError, error, isLoading, refetch } = useGetAllBerasQuery();
  const [deleteBeras, { isLoading: isDeleteLoading }] = useGetDeleteBerasMutation();
  const [updateBeras, { isLoading: isUpdateLoading }] = useGetUpdateBerasMutation();
  const [createBeras, { isLoading: isCreateLoading }] = useGetCreateBerasMutation();

  const useDetailBeras = (berasId) => {
    return useGetDetailBerasQuery(berasId, { skip: !berasId });
  };

  return {
    fetchedData,
    isError,
    error,
    isLoading,
    refetchBeras: refetch,
    deleteBeras,
    isDeleteLoading,
    updateBerasData: ({ id, body }) => updateBeras({ id, body }),
    isUpdateLoading,
    createBerasData: (body) => createBeras(body),
    isCreateLoading,
    useDetailBeras,
  };
};
