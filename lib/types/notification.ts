export interface Notification {
  id: number;
  title: string;
  desc: string;
  updated_at: string;
}

export interface NotificationStream {
  id?: number;
  CreatedAt?: string | Date;
  UpdatedAt?: string | Date;
  DeletedAt?: string | Date;
  Title?: string;
  Description?: string;
  title?: string;
  desc?: string;
  description?: string;
}
