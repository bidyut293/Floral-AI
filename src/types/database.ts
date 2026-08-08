/**
 * Hand-maintained mirror of supabase/migrations/*.sql.
 *
 * The shape (Tables / Views / Functions / Enums / CompositeTypes, with a
 * `Relationships` array on every table) is what `@supabase/supabase-js`
 * requires of a `GenericSchema` — deviating from it silently collapses the
 * client's inferred argument types to `never`.
 *
 * Regenerate with:
 *   npx supabase gen types typescript --project-id <id> > src/types/database.ts
 */

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "in_production"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type PaymentMethod = "card" | "upi" | "netbanking" | "wallet" | "cod";
export type EnquiryStatus = "new" | "contacted" | "quoted" | "won" | "closed";
export type UserRole = "customer" | "wholesale" | "admin";

export type ApplicationTrack = "work" | "learn";
export type ApplicationStatus =
  | "new"
  | "reviewing"
  | "shortlisted"
  | "accepted"
  | "declined"
  | "withdrawn";
export type SkillLevel = "none" | "beginner" | "intermediate" | "advanced";

export interface ShippingAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          phone: string | null;
          avatar_url: string | null;
          role: UserRole;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          role?: UserRole;
          updated_at?: string;
        };
        Relationships: [];
      };

      addresses: {
        Row: {
          id: string;
          user_id: string;
          label: string | null;
          full_name: string;
          phone: string;
          line1: string;
          line2: string | null;
          city: string;
          state: string;
          postal_code: string;
          country: string;
          is_default: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          label?: string | null;
          full_name: string;
          phone: string;
          line1: string;
          line2?: string | null;
          city: string;
          state: string;
          postal_code: string;
          country?: string;
          is_default?: boolean;
        };
        Update: {
          label?: string | null;
          full_name?: string;
          phone?: string;
          line1?: string;
          line2?: string | null;
          city?: string;
          state?: string;
          postal_code?: string;
          country?: string;
          is_default?: boolean;
        };
        Relationships: [];
      };

      orders: {
        Row: {
          id: string;
          order_number: string;
          user_id: string | null;
          email: string;
          phone: string | null;
          status: OrderStatus;
          payment_status: PaymentStatus;
          payment_method: PaymentMethod;
          payment_ref: string | null;
          subtotal: number;
          shipping_fee: number;
          discount: number;
          total: number;
          currency: string;
          shipping_address: ShippingAddress;
          notes: string | null;
          is_demo: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_number: string;
          user_id?: string | null;
          email: string;
          phone?: string | null;
          status?: OrderStatus;
          payment_status?: PaymentStatus;
          payment_method: PaymentMethod;
          payment_ref?: string | null;
          subtotal: number;
          shipping_fee?: number;
          discount?: number;
          total: number;
          currency?: string;
          shipping_address: ShippingAddress;
          notes?: string | null;
          is_demo?: boolean;
        };
        Update: {
          status?: OrderStatus;
          payment_status?: PaymentStatus;
          payment_ref?: string | null;
        };
        Relationships: [];
      };

      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_slug: string;
          product_name: string;
          variant: string | null;
          unit_price: number;
          quantity: number;
          line_total: number;
          image_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_slug: string;
          product_name: string;
          variant?: string | null;
          unit_price: number;
          quantity: number;
          line_total: number;
          image_url?: string | null;
        };
        Update: {
          quantity?: number;
          line_total?: number;
        };
        Relationships: [];
      };

      wholesale_enquiries: {
        Row: {
          id: string;
          user_id: string | null;
          contact_name: string;
          business_name: string;
          email: string;
          phone: string;
          city: string | null;
          country: string;
          categories: string[];
          estimated_qty: number | null;
          target_date: string | null;
          message: string | null;
          status: EnquiryStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          contact_name: string;
          business_name: string;
          email: string;
          phone: string;
          city?: string | null;
          country?: string;
          categories?: string[];
          estimated_qty?: number | null;
          target_date?: string | null;
          message?: string | null;
          status?: EnquiryStatus;
        };
        Update: {
          status?: EnquiryStatus;
        };
        Relationships: [];
      };

      contact_messages: {
        Row: {
          id: string;
          name: string;
          email: string;
          subject: string | null;
          message: string;
          handled: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          subject?: string | null;
          message: string;
          handled?: boolean;
        };
        Update: {
          handled?: boolean;
        };
        Relationships: [];
      };

      newsletter_subscribers: {
        Row: {
          id: string;
          email: string;
          source: string | null;
          unsubscribed: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          source?: string | null;
          unsubscribed?: boolean;
        };
        Update: {
          unsubscribed?: boolean;
        };
        Relationships: [];
      };

      applications: {
        Row: {
          id: string;
          user_id: string | null;
          track: ApplicationTrack;
          full_name: string;
          email: string;
          phone: string;
          city: string | null;
          country: string;
          option_slug: string;
          skill: SkillLevel;
          availability: string | null;
          portfolio_url: string | null;
          message: string | null;
          status: ApplicationStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          track: ApplicationTrack;
          full_name: string;
          email: string;
          phone: string;
          city?: string | null;
          country?: string;
          option_slug: string;
          skill?: SkillLevel;
          availability?: string | null;
          portfolio_url?: string | null;
          message?: string | null;
          status?: ApplicationStatus;
        };
        Update: {
          status?: ApplicationStatus;
        };
        Relationships: [];
      };

      reviews: {
        Row: {
          id: string;
          product_slug: string;
          user_id: string;
          rating: number;
          title: string | null;
          body: string | null;
          is_published: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_slug: string;
          user_id: string;
          rating: number;
          title?: string | null;
          body?: string | null;
          is_published?: boolean;
        };
        Update: {
          rating?: number;
          title?: string | null;
          body?: string | null;
          is_published?: boolean;
        };
        Relationships: [];
      };
    };

    Views: { [_ in never]: never };

    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };

    Enums: {
      order_status: OrderStatus;
      payment_status: PaymentStatus;
      payment_method: PaymentMethod;
      enquiry_status: EnquiryStatus;
      user_role: UserRole;
      application_track: ApplicationTrack;
      application_status: ApplicationStatus;
      skill_level: SkillLevel;
    };

    CompositeTypes: { [_ in never]: never };
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];
