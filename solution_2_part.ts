// часть 1

interface User {
  id: number;
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  bio?: string;
  avatarUrl?: string;
  role: 'admin' | 'user' | 'moderator';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// часть 2

type UserPublic = Readonly<Omit<User, 'password' | 'email' | 'isActive'>>;

type UserListItem = Pick<User, 'id' | 'username' | 'avatarUrl' | 'role'>;

type UserEditForm = Partial<Omit<User, 'id' | 'role' | 'createdAt' | 'updatedAt'>>;

type UserSecuritySettings = Pick<User, 'email' | 'password'>;

type UserAdminView = Required<User>;

// часть 3

type AdminActions = 'ban' | 'unban' | 'changeRole' | 'deleteAccount' | 'resetPassword';

type SafeAdminActions = Exclude<AdminActions, 'deleteAccount' | 'resetPassword'>;
// 'ban' | 'unban' | 'changeRole'

type DestructiveActions = Extract<AdminActions, 'deleteAccount' | 'resetPassword'>;
// 'deleteAccount' | 'resetPassword'

type NullableUser = User | null | undefined;
type DefiniteUser = NonNullable<NullableUser>;
// User

// часть 4

async function fetchUser(id: number): Promise<User> {
  return {} as User;
}

async function fetchUserList(): Promise<UserListItem[]> {
  return [];
}

function buildUserEditForm(user: User): UserEditForm {
  return {};
}

type FetchUserResult = Awaited<ReturnType<typeof fetchUser>>;
// User

type FetchUserListResult = Awaited<ReturnType<typeof fetchUserList>>;
// UserListItem[]

type EditFormResult = ReturnType<typeof buildUserEditForm>;
// UserEditForm

// часть 5

type UserCreateRequest = Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>;

type UserUpdateRequest = Partial<Omit<UserCreateRequest, 'role'>>;

type UserSafeResponse = Readonly<Omit<User, 'password'>>;

interface UserService {
  create(data: UserCreateRequest): Promise<UserSafeResponse>;
  update(id: number, data: UserUpdateRequest): Promise<UserSafeResponse>;
  findById(id: number): Promise<UserSafeResponse | null>;
  findAll(): Promise<UserListItem[]>;
  delete(id: number): Promise<void>;
}