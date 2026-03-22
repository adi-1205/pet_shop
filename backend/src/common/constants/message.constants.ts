export const MESSAGE = {
  SUCCESS: {
    AUTH: {
      REGISTER: 'Register Success',
      LOGIN: 'Login Success',
    },
    PET: {
      CREATED: 'Pet created successfully',
      GET_PETS: 'Pets retrieved successfully',
      GET_PET: 'Pet retrieved successfully',
      UPDATED: 'Pet updated successfully',
      STATUS_UPDATED: 'Pet status updated successfully',
      DELETED: 'Pet deleted successfully',
    },
    SPECIES: {
      CREATED: 'Species created successfully',
      GET_ALL: 'Species retrieved successfully',
      DELETED: 'Species deleted successfully',
    },
    BREED: {
      CREATED: 'Breed created successfully',
      GET_ALL: 'Breeds retrieved successfully',
      DELETED: 'Breed deleted successfully',
    },
    ADOPTION: {
      GET_REQUESTS: 'Adoption requests retrieved successfully',
      CREATE_REQUEST: 'Adoption request created successfully',
      UPDATE_STATUS: 'Adoption request status updated successfully',
    },
  },
  ERROR: {
    SOMETHING_WENT_WRONG: 'Something went wrong',
    AUTH: {
      REGISTER: 'Register Failed',
      LOGIN: 'Login Failed',
      EMAIL_ALREADY_EXISTS: 'Email already exists',
      INVALID_CREDENTIALS: 'Invalid credentials',
    },
    RBAC: {
      ACCESS_DENIED: 'You can not access this resource',
    },
    PET: {
      NOT_FOUND: 'Pet not found',
      ALREADY_ADOPTED: 'Pet already adopted',
    },
    SPECIES: {
      NOT_FOUND: 'Species not found',
      ALREADY_EXISTS: 'Species already exists',
    },
    BREED: {
      NOT_FOUND: 'Breed not found',
      ALREADY_EXISTS: 'Breed already exists for this species',
    },
    ADOPTION: {
      REQUEST_NOT_FOUND: 'Adoption request not found',
      ALREADY_PROCESSED: 'Adoption request is already processed',
      ALREADY_REQUESTED: 'You have already submitted an adoption request for this pet',
    },
  },
};
