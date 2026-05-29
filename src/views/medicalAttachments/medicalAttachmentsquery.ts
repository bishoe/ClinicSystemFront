import { gql } from '@apollo/client';

// Queries
export const GET_MEDICAL_ATTACHMENTS_BY_RECORD = gql`
  query GetMedicalAttachmentsByRecord($recordId: Int!) {
    medicalAttachmentsByRecord(recordId: $recordId) {
      attachmentID
      recordID
      fileName
      storedFileName
      filePath
      fileExtension
      fileSizeKB
      attachmentType
      description
      attachmentDate
      thumbnailPath
      createdAt
      createdBy
      isActive
    }
  }
`;

export const GET_MEDICAL_ATTACHMENT_BY_ID = gql`
  query GetMedicalAttachmentById($id: Int!) {
    medicalAttachmentById(id: $id) {
      attachmentID
      recordID
      fileName
      storedFileName
      filePath
      fileExtension
      fileSizeKB
      attachmentType
      description
      attachmentDate
      thumbnailPath
      createdAt
      createdBy
      isActive
    }
  }
`;

// Mutations
export const CREATE_MEDICAL_ATTACHMENT = gql`
  mutation CreateMedicalAttachment($input: CreateMedicalAttachmentInput!) {
    createMedicalAttachment(input: $input) {
      attachmentID
      recordID
      fileName
      attachmentType
      isActive
    }
  }
`;

export const UPDATE_MEDICAL_ATTACHMENT = gql`
  mutation UpdateMedicalAttachment($input: UpdateMedicalAttachmentInput!) {
    updateMedicalAttachment(input: $input) {
      attachmentID
      fileName
      description
      attachmentType
    }
  }
`;

export const SOFT_DELETE_MEDICAL_ATTACHMENT = gql`
  mutation SoftDeleteMedicalAttachment($input: DeleteMedicalAttachmentInput!) {
    softDeleteMedicalAttachment(input: $input)
  }
`;