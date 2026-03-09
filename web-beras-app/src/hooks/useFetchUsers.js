import {
    useGetAllUsersQuery,
    useCreateUserMutation,
    useUpdateUserMutation,
    useDeleteUserMutation,
} from "@/lib/api/userAPI";

export const useFetchUsers = () => {
    const { data: fetchedData, isError, error, isLoading } = useGetAllUsersQuery();
    const [createUser, { isLoading: isCreateLoading }] = useCreateUserMutation();
    const [updateUser, { isLoading: isUpdateLoading }] = useUpdateUserMutation();
    const [deleteUser, { isLoading: isDeleteLoading }] = useDeleteUserMutation();

    return {
        fetchedData,
        isError,
        error,
        isLoading,
        createUserData: (body) => createUser(body),
        isCreateLoading,
        updateUserData: ({ id, body }) => updateUser({ id, body }),
        isUpdateLoading,
        deleteUserData: (id) => deleteUser(id),
        isDeleteLoading,
    };
};
