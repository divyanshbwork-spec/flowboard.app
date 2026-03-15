export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string | null;
          avatar_url?: string | null;
          updated_at?: string;
        };
      };
      workspaces: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          logo_url: string | null;
          owner_id: string;
          plan: "free" | "pro";
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          logo_url?: string | null;
          owner_id: string;
          plan?: "free" | "pro";
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["workspaces"]["Insert"]>;
      };
      workspace_members: {
        Row: {
          id: string;
          workspace_id: string;
          user_id: string;
          role: "owner" | "admin" | "member" | "client";
          invited_email: string | null;
          invite_token: string | null;
          invite_accepted: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          user_id: string;
          role?: "owner" | "admin" | "member" | "client";
          invited_email?: string | null;
          invite_token?: string | null;
          invite_accepted?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["workspace_members"]["Insert"]>;
      };
      boards: {
        Row: {
          id: string;
          workspace_id: string;
          title: string;
          description: string | null;
          cover_color: string | null;
          visibility: "workspace" | "private" | "client";
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          title: string;
          description?: string | null;
          cover_color?: string | null;
          visibility?: "workspace" | "private" | "client";
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["boards"]["Insert"]>;
      };
      lists: {
        Row: {
          id: string;
          board_id: string;
          title: string;
          position: number;
          color: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          board_id: string;
          title: string;
          position: number;
          color?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["lists"]["Insert"]>;
      };
      cards: {
        Row: {
          id: string;
          list_id: string;
          board_id: string;
          title: string;
          description: string | null;
          due_date: string | null;
          position: number;
          priority: "none" | "low" | "medium" | "high" | "urgent";
          labels: string[];
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          list_id: string;
          board_id: string;
          title: string;
          description?: string | null;
          due_date?: string | null;
          position: number;
          priority?: "none" | "low" | "medium" | "high" | "urgent";
          labels?: string[];
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["cards"]["Insert"]>;
      };
      card_members: {
        Row: {
          id: string;
          card_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: { id?: string; card_id: string; user_id: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["card_members"]["Insert"]>;
      };
      card_checklist_items: {
        Row: {
          id: string;
          card_id: string;
          title: string;
          completed: boolean;
          position: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          card_id: string;
          title: string;
          completed?: boolean;
          position: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["card_checklist_items"]["Insert"]>;
      };
      comments: {
        Row: {
          id: string;
          card_id: string;
          user_id: string;
          content: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          card_id: string;
          user_id: string;
          content: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["comments"]["Insert"]>;
      };
      attachments: {
        Row: {
          id: string;
          card_id: string;
          user_id: string;
          file_name: string;
          file_url: string;
          file_size: number | null;
          file_type: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          card_id: string;
          user_id: string;
          file_name: string;
          file_url: string;
          file_size?: number | null;
          file_type?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["attachments"]["Insert"]>;
      };
      activity_logs: {
        Row: {
          id: string;
          workspace_id: string;
          board_id: string | null;
          card_id: string | null;
          user_id: string;
          action: string;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          board_id?: string | null;
          card_id?: string | null;
          user_id: string;
          action: string;
          metadata?: Json;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["activity_logs"]["Insert"]>;
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          message: string;
          read: boolean;
          link: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          message: string;
          read?: boolean;
          link?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
      };
    };
  };
};

// Convenience types
export type User = Database["public"]["Tables"]["users"]["Row"];
export type Workspace = Database["public"]["Tables"]["workspaces"]["Row"];
export type WorkspaceMember = Database["public"]["Tables"]["workspace_members"]["Row"];
export type Board = Database["public"]["Tables"]["boards"]["Row"];
export type List = Database["public"]["Tables"]["lists"]["Row"];
export type Card = Database["public"]["Tables"]["cards"]["Row"];
export type CardMember = Database["public"]["Tables"]["card_members"]["Row"];
export type ChecklistItem = Database["public"]["Tables"]["card_checklist_items"]["Row"];
export type Comment = Database["public"]["Tables"]["comments"]["Row"];
export type Attachment = Database["public"]["Tables"]["attachments"]["Row"];
export type ActivityLog = Database["public"]["Tables"]["activity_logs"]["Row"];
export type Notification = Database["public"]["Tables"]["notifications"]["Row"];

export type WorkspaceRole = "owner" | "admin" | "member" | "client";
export type BoardVisibility = "workspace" | "private" | "client";
export type CardPriority = "none" | "low" | "medium" | "high" | "urgent";
export type WorkspacePlan = "free" | "pro";

export type CardWithMembers = Card & {
  card_members: (CardMember & { user: User })[];
  checklist_items: ChecklistItem[];
  comments: (Comment & { user: User })[];
  attachments: Attachment[];
};

export type ListWithCards = List & {
  cards: CardWithMembers[];
};

export type BoardWithLists = Board & {
  lists: ListWithCards[];
};

export type WorkspaceWithMembers = Workspace & {
  workspace_members: (WorkspaceMember & { user: User })[];
};
