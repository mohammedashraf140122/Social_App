const BaseAction = require('../../../shared/base/BaseAction');
const AppError = require('../../../shared/errors/AppError');
const PreSigner = require('../../../shared/utils/presigner.util');
const { createUploadStrategy } = require('../../../infrastructure/upload/upload.factory');
const fileRepository = require('../repositories/file.repository');
const userRepository = require('../../auth/repositories/user.repository');

const uploadStrategy = createUploadStrategy();

class UploadProfilePicAction extends BaseAction {
  async execute({ file }, { user }) {
    const dbUser = await userRepository.findById(user._id);
    if (!dbUser) throw new AppError('User not found', 404);

    const oldFile = await fileRepository.findProfileByUser(user._id);
    if (oldFile) {
      await uploadStrategy.delete(oldFile.path);
      await oldFile.deleteOne();
    }

    const uploaded = await uploadStrategy.upload(file, { subfolder: 'profiles' });
    const fileRecord = await fileRepository.create({ user: user._id, ...uploaded, type: 'profile' });
    dbUser.profilePic = uploaded.path;
    await dbUser.save();

    return { user: { id: dbUser._id, profilePic: dbUser.profilePic }, file: fileRecord };
  }
}

class DeleteProfilePicAction extends BaseAction {
  async execute(_input, { user }) {
    const dbUser = await userRepository.findById(user._id);
    if (!dbUser) throw new AppError('User not found', 404);

    const fileRecord = await fileRepository.findProfileByUser(user._id);
    if (fileRecord) {
      await uploadStrategy.delete(fileRecord.path);
      await fileRecord.deleteOne();
    }
    dbUser.profilePic = null;
    await dbUser.save();
    return { success: true, message: 'Profile picture deleted' };
  }
}

class GetUploadedFilesAction extends BaseAction {
  async execute(_input, { user }) {
    return fileRepository.findByUser(user._id);
  }
}

class GetPresignedUrlAction extends BaseAction {
  async execute({ fileId }, { user }) {
    const file = await fileRepository.findByUserAndId(user._id, fileId);
    if (!file) throw new AppError('File not found', 404);
    return PreSigner.sign({ fileId: file._id.toString(), userId: user._id, path: file.path });
  }
}

class UploadPostImagesAction extends BaseAction {
  async execute({ files }, { user }) {
    if (!files?.length) throw new AppError('No files uploaded');
    const uploaded = [];
    for (const file of files) {
      const result = await uploadStrategy.upload(file, { subfolder: 'posts' });
      const record = await fileRepository.create({
        user: user._id,
        ...result,
        type: 'post',
      });
      uploaded.push({ path: result.path, fileId: record._id });
    }
    return { images: uploaded.map((u) => u.path), files: uploaded };
  }
}

module.exports = {
  uploadProfilePicAction: new UploadProfilePicAction(),
  deleteProfilePicAction: new DeleteProfilePicAction(),
  getUploadedFilesAction: new GetUploadedFilesAction(),
  getPresignedUrlAction: new GetPresignedUrlAction(),
  uploadPostImagesAction: new UploadPostImagesAction(),
};
