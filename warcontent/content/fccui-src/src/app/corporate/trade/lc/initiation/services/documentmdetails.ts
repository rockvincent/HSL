export class DocumentDetailsMap {
  constructor(
    public fileName: string,
    public attachmentId: string,
    public documentTypes: string,
    public numberOfOriginals: string,
    public numberOfPhotocopies: string,
    public docsDate: string,
    public docsName: string,
    public totalPhotocopies: string,
    public docsNumber: string,
    public required: boolean,
    public maxlength: number
) {}
}
