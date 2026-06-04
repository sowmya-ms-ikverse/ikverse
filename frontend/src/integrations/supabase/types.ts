export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      admin_audit_log: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string
          created_at: string
          details: Json
          id: string
          target_email: string | null
          target_user_id: string | null
        }
        Insert: {
          action: string
          actor_email?: string | null
          actor_id: string
          created_at?: string
          details?: Json
          id?: string
          target_email?: string | null
          target_user_id?: string | null
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string
          created_at?: string
          details?: Json
          id?: string
          target_email?: string | null
          target_user_id?: string | null
        }
        Relationships: []
      }
      ai_config: {
        Row: {
          api_key_name: string | null
          created_at: string
          id: string
          is_active: boolean | null
          model: string
          provider: string
          updated_at: string
        }
        Insert: {
          api_key_name?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          model?: string
          provider?: string
          updated_at?: string
        }
        Update: {
          api_key_name?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          model?: string
          provider?: string
          updated_at?: string
        }
        Relationships: []
      }
      ai_renders: {
        Row: {
          cost_estimate: Json | null
          created_at: string
          design_style: string
          detailed_breakdown: Json | null
          dimensions: Json
          id: string
          image_url: string
          prompt: string
          room_type: string
          storage_path: string
          units: string[] | null
          user_id: string
        }
        Insert: {
          cost_estimate?: Json | null
          created_at?: string
          design_style: string
          detailed_breakdown?: Json | null
          dimensions: Json
          id?: string
          image_url: string
          prompt: string
          room_type: string
          storage_path: string
          units?: string[] | null
          user_id: string
        }
        Update: {
          cost_estimate?: Json | null
          created_at?: string
          design_style?: string
          detailed_breakdown?: Json | null
          dimensions?: Json
          id?: string
          image_url?: string
          prompt?: string
          room_type?: string
          storage_path?: string
          units?: string[] | null
          user_id?: string
        }
        Relationships: []
      }
      ai_scene_projects: {
        Row: {
          company_id: string | null
          created_at: string
          id: string
          scene_image_url: string
          skp_file_url: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          id?: string
          scene_image_url: string
          skp_file_url?: string | null
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          id?: string
          scene_image_url?: string
          skp_file_url?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_scene_renders: {
        Row: {
          created_at: string
          credits_used: number
          id: string
          lighting: string | null
          prompt: string
          resolution: string
          result_image_url: string
          scene_id: string
          style: string | null
          upscaled: boolean
          user_id: string
        }
        Insert: {
          created_at?: string
          credits_used?: number
          id?: string
          lighting?: string | null
          prompt: string
          resolution?: string
          result_image_url: string
          scene_id: string
          style?: string | null
          upscaled?: boolean
          user_id: string
        }
        Update: {
          created_at?: string
          credits_used?: number
          id?: string
          lighting?: string | null
          prompt?: string
          resolution?: string
          result_image_url?: string
          scene_id?: string
          style?: string | null
          upscaled?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_scene_renders_scene_id_fkey"
            columns: ["scene_id"]
            isOneToOne: false
            referencedRelation: "ai_scene_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_scene_tags: {
        Row: {
          bbox: Json | null
          color_hex: string | null
          created_at: string
          display_order: number
          fill_mode: string
          id: string
          label: string
          mask_image_url: string | null
          mask_storage_path: string | null
          note: string | null
          reference_image_url: string | null
          scene_id: string
          swatch_image_url: string | null
        }
        Insert: {
          bbox?: Json | null
          color_hex?: string | null
          created_at?: string
          display_order?: number
          fill_mode?: string
          id?: string
          label: string
          mask_image_url?: string | null
          mask_storage_path?: string | null
          note?: string | null
          reference_image_url?: string | null
          scene_id: string
          swatch_image_url?: string | null
        }
        Update: {
          bbox?: Json | null
          color_hex?: string | null
          created_at?: string
          display_order?: number
          fill_mode?: string
          id?: string
          label?: string
          mask_image_url?: string | null
          mask_storage_path?: string | null
          note?: string | null
          reference_image_url?: string | null
          scene_id?: string
          swatch_image_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_scene_tags_scene_id_fkey"
            columns: ["scene_id"]
            isOneToOne: false
            referencedRelation: "ai_scene_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_scene_views: {
        Row: {
          created_at: string
          display_order: number
          id: string
          image_url: string
          scene_id: string
          storage_path: string | null
          view_label: string
        }
        Insert: {
          created_at?: string
          display_order?: number
          id?: string
          image_url: string
          scene_id: string
          storage_path?: string | null
          view_label?: string
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          image_url?: string
          scene_id?: string
          storage_path?: string | null
          view_label?: string
        }
        Relationships: []
      }
      boq_line_items: {
        Row: {
          base_price: number
          created_at: string
          depth: number
          final_price: number
          height: number
          id: string
          markup_percent: number
          materials_text: string
          particulars: string
          qty: number
          rate: number
          room_id: string
          sort_order: number
          source_ref: Json
          source_type: string
          unit: string
          width: number
        }
        Insert: {
          base_price?: number
          created_at?: string
          depth?: number
          final_price?: number
          height?: number
          id?: string
          markup_percent?: number
          materials_text?: string
          particulars?: string
          qty?: number
          rate?: number
          room_id: string
          sort_order?: number
          source_ref?: Json
          source_type?: string
          unit?: string
          width?: number
        }
        Update: {
          base_price?: number
          created_at?: string
          depth?: number
          final_price?: number
          height?: number
          id?: string
          markup_percent?: number
          materials_text?: string
          particulars?: string
          qty?: number
          rate?: number
          room_id?: string
          sort_order?: number
          source_ref?: Json
          source_type?: string
          unit?: string
          width?: number
        }
        Relationships: [
          {
            foreignKeyName: "boq_line_items_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "boq_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      boq_quotes: {
        Row: {
          boq_date: string
          boq_number: string
          client_location: string
          client_name: string
          company_id: string | null
          created_at: string
          designer_id: string
          discount_type: string
          discount_value: number
          gst_percent: number
          id: string
          notes: string
          project_name: string
          status: string
          totals_snapshot: Json
          updated_at: string
          valid_till: string
        }
        Insert: {
          boq_date?: string
          boq_number: string
          client_location?: string
          client_name?: string
          company_id?: string | null
          created_at?: string
          designer_id: string
          discount_type?: string
          discount_value?: number
          gst_percent?: number
          id?: string
          notes?: string
          project_name?: string
          status?: string
          totals_snapshot?: Json
          updated_at?: string
          valid_till?: string
        }
        Update: {
          boq_date?: string
          boq_number?: string
          client_location?: string
          client_name?: string
          company_id?: string | null
          created_at?: string
          designer_id?: string
          discount_type?: string
          discount_value?: number
          gst_percent?: number
          id?: string
          notes?: string
          project_name?: string
          status?: string
          totals_snapshot?: Json
          updated_at?: string
          valid_till?: string
        }
        Relationships: []
      }
      boq_rooms: {
        Row: {
          created_at: string
          id: string
          label: string
          room_type: string
          scope_id: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          id?: string
          label?: string
          room_type: string
          scope_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          room_type?: string
          scope_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "boq_rooms_scope_id_fkey"
            columns: ["scope_id"]
            isOneToOne: false
            referencedRelation: "boq_scopes"
            referencedColumns: ["id"]
          },
        ]
      }
      boq_scopes: {
        Row: {
          created_at: string
          id: string
          quote_id: string
          scope_type: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          id?: string
          quote_id: string
          scope_type: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          quote_id?: string
          scope_type?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "boq_scopes_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "boq_quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          billing_email: string | null
          brand_name: string | null
          company_code: string | null
          created_at: string
          created_by: string
          domain: string | null
          gst_number: string | null
          id: string
          invoice_logo_url: string | null
          logo_url: string | null
          mapped_gateway_id: string | null
          name: string
          poc_email: string | null
          poc_name: string | null
          poc_phone: string | null
          project_admin_email: string | null
          registered_address: string | null
          serviceable_cities: string[] | null
          slug: string
          status: string
          subscription_plan: string
          updated_at: string
          zoom_license: string | null
        }
        Insert: {
          billing_email?: string | null
          brand_name?: string | null
          company_code?: string | null
          created_at?: string
          created_by: string
          domain?: string | null
          gst_number?: string | null
          id?: string
          invoice_logo_url?: string | null
          logo_url?: string | null
          mapped_gateway_id?: string | null
          name: string
          poc_email?: string | null
          poc_name?: string | null
          poc_phone?: string | null
          project_admin_email?: string | null
          registered_address?: string | null
          serviceable_cities?: string[] | null
          slug: string
          status?: string
          subscription_plan?: string
          updated_at?: string
          zoom_license?: string | null
        }
        Update: {
          billing_email?: string | null
          brand_name?: string | null
          company_code?: string | null
          created_at?: string
          created_by?: string
          domain?: string | null
          gst_number?: string | null
          id?: string
          invoice_logo_url?: string | null
          logo_url?: string | null
          mapped_gateway_id?: string | null
          name?: string
          poc_email?: string | null
          poc_name?: string | null
          poc_phone?: string | null
          project_admin_email?: string | null
          registered_address?: string | null
          serviceable_cities?: string[] | null
          slug?: string
          status?: string
          subscription_plan?: string
          updated_at?: string
          zoom_license?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "companies_mapped_gateway_id_fkey"
            columns: ["mapped_gateway_id"]
            isOneToOne: false
            referencedRelation: "payment_gateway_configs"
            referencedColumns: ["id"]
          },
        ]
      }
      company_ai_credit_distributions: {
        Row: {
          allocated_by: string
          company_id: string
          created_at: string
          credits_allocated: number
          designer_id: string
          id: string
          notes: string | null
        }
        Insert: {
          allocated_by: string
          company_id: string
          created_at?: string
          credits_allocated: number
          designer_id: string
          id?: string
          notes?: string | null
        }
        Update: {
          allocated_by?: string
          company_id?: string
          created_at?: string
          credits_allocated?: number
          designer_id?: string
          id?: string
          notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_ai_credit_distributions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_ai_credit_distributions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_ai_credit_distributions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies_public_branding"
            referencedColumns: ["id"]
          },
        ]
      }
      company_ai_wallets: {
        Row: {
          balance: number
          company_id: string
          created_at: string
          id: string
          updated_at: string
        }
        Insert: {
          balance?: number
          company_id: string
          created_at?: string
          id?: string
          updated_at?: string
        }
        Update: {
          balance?: number
          company_id?: string
          created_at?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_ai_wallets_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_ai_wallets_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_ai_wallets_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies_public_branding"
            referencedColumns: ["id"]
          },
        ]
      }
      company_invitations: {
        Row: {
          company_id: string
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          role: string
          status: string
        }
        Insert: {
          company_id: string
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by: string
          role?: string
          status?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          role?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_invitations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_invitations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_invitations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies_public_branding"
            referencedColumns: ["id"]
          },
        ]
      }
      company_members: {
        Row: {
          company_id: string
          created_at: string
          id: string
          role: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          role?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          role?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_members_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_members_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_members_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies_public_branding"
            referencedColumns: ["id"]
          },
        ]
      }
      company_pricing_settings: {
        Row: {
          company_id: string
          created_at: string
          id: string
          initialized_at: string
          initialized_by: string | null
          source: string
          updated_at: string
        }
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          initialized_at?: string
          initialized_by?: string | null
          source: string
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          initialized_at?: string
          initialized_by?: string | null
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      consultation_bookings: {
        Row: {
          consultation_type: string
          created_at: string
          duration_minutes: number
          homeowner_id: string
          id: string
          package_id: string
          package_label: string
          package_price: number
          professional_id: string | null
          professional_name: string | null
          scheduled_date: string
          scheduled_time: string
          status: string
          updated_at: string
          zoom_join_url: string | null
          zoom_meeting_id: string | null
        }
        Insert: {
          consultation_type: string
          created_at?: string
          duration_minutes?: number
          homeowner_id: string
          id?: string
          package_id: string
          package_label: string
          package_price?: number
          professional_id?: string | null
          professional_name?: string | null
          scheduled_date: string
          scheduled_time: string
          status?: string
          updated_at?: string
          zoom_join_url?: string | null
          zoom_meeting_id?: string | null
        }
        Update: {
          consultation_type?: string
          created_at?: string
          duration_minutes?: number
          homeowner_id?: string
          id?: string
          package_id?: string
          package_label?: string
          package_price?: number
          professional_id?: string | null
          professional_name?: string | null
          scheduled_date?: string
          scheduled_time?: string
          status?: string
          updated_at?: string
          zoom_join_url?: string | null
          zoom_meeting_id?: string | null
        }
        Relationships: []
      }
      credit_packages: {
        Row: {
          created_at: string
          created_by: string | null
          credits: number
          currency: string
          description: string
          end_date: string | null
          featured: boolean
          featured_label: string
          id: string
          is_active: boolean
          linked_promo_code_id: string | null
          name: string
          original_price: number
          package_type: Database["public"]["Enums"]["credit_package_type"]
          price: number
          sort_order: number
          start_date: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          credits: number
          currency?: string
          description?: string
          end_date?: string | null
          featured?: boolean
          featured_label?: string
          id?: string
          is_active?: boolean
          linked_promo_code_id?: string | null
          name: string
          original_price?: number
          package_type: Database["public"]["Enums"]["credit_package_type"]
          price: number
          sort_order?: number
          start_date?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          credits?: number
          currency?: string
          description?: string
          end_date?: string | null
          featured?: boolean
          featured_label?: string
          id?: string
          is_active?: boolean
          linked_promo_code_id?: string | null
          name?: string
          original_price?: number
          package_type?: Database["public"]["Enums"]["credit_package_type"]
          price?: number
          sort_order?: number
          start_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_packages_linked_promo_code_id_fkey"
            columns: ["linked_promo_code_id"]
            isOneToOne: false
            referencedRelation: "promo_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      design_preference_results: {
        Row: {
          analysis: Json
          created_at: string
          id: string
          selected_styles: string[]
          updated_at: string
          user_id: string
        }
        Insert: {
          analysis?: Json
          created_at?: string
          id?: string
          selected_styles?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          analysis?: Json
          created_at?: string
          id?: string
          selected_styles?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      design_quiz_images: {
        Row: {
          created_at: string
          dominant_colors: string[] | null
          id: string
          image_url: string
          is_active: boolean | null
          room_type: string
          style: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          dominant_colors?: string[] | null
          id?: string
          image_url: string
          is_active?: boolean | null
          room_type: string
          style: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          dominant_colors?: string[] | null
          id?: string
          image_url?: string
          is_active?: boolean | null
          room_type?: string
          style?: string
          updated_at?: string
        }
        Relationships: []
      }
      designer_album_images: {
        Row: {
          album_id: string
          created_at: string
          designer_id: string
          id: string
          image_url: string
          sort_order: number
          storage_path: string
          title: string
          updated_at: string
        }
        Insert: {
          album_id: string
          created_at?: string
          designer_id: string
          id?: string
          image_url: string
          sort_order?: number
          storage_path: string
          title?: string
          updated_at?: string
        }
        Update: {
          album_id?: string
          created_at?: string
          designer_id?: string
          id?: string
          image_url?: string
          sort_order?: number
          storage_path?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "designer_album_images_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "designer_albums"
            referencedColumns: ["id"]
          },
        ]
      }
      designer_albums: {
        Row: {
          category: string
          cover_image_url: string | null
          created_at: string
          designer_id: string
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          category?: string
          cover_image_url?: string | null
          created_at?: string
          designer_id: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          category?: string
          cover_image_url?: string | null
          created_at?: string
          designer_id?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      designer_reviews: {
        Row: {
          created_at: string
          designer_id: string
          id: string
          project_name: string
          rating: number
          review: string
          reviewer_avatar: string | null
          reviewer_id: string
          reviewer_name: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          designer_id: string
          id?: string
          project_name?: string
          rating: number
          review?: string
          reviewer_avatar?: string | null
          reviewer_id: string
          reviewer_name?: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          designer_id?: string
          id?: string
          project_name?: string
          rating?: number
          review?: string
          reviewer_avatar?: string | null
          reviewer_id?: string
          reviewer_name?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      designer_subscriptions: {
        Row: {
          ai_credits_remaining: number
          ai_credits_reset_at: string
          created_at: string
          free_credits_remaining: number
          free_credits_reset_at: string
          id: string
          is_active: boolean
          plan: Database["public"]["Enums"]["designer_plan"]
          updated_at: string
          user_id: string
        }
        Insert: {
          ai_credits_remaining?: number
          ai_credits_reset_at?: string
          created_at?: string
          free_credits_remaining?: number
          free_credits_reset_at?: string
          id?: string
          is_active?: boolean
          plan?: Database["public"]["Enums"]["designer_plan"]
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_credits_remaining?: number
          ai_credits_reset_at?: string
          created_at?: string
          free_credits_remaining?: number
          free_credits_reset_at?: string
          id?: string
          is_active?: boolean
          plan?: Database["public"]["Enums"]["designer_plan"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      designer_wallets: {
        Row: {
          balance: number
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          balance?: number
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      dp_album_images: {
        Row: {
          album_id: string
          created_at: string
          id: string
          image_url: string
          metadata: Json | null
          storage_path: string
          title: string
          updated_at: string
        }
        Insert: {
          album_id: string
          created_at?: string
          id?: string
          image_url: string
          metadata?: Json | null
          storage_path: string
          title?: string
          updated_at?: string
        }
        Update: {
          album_id?: string
          created_at?: string
          id?: string
          image_url?: string
          metadata?: Json | null
          storage_path?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dp_album_images_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "dp_albums"
            referencedColumns: ["id"]
          },
        ]
      }
      dp_albums: {
        Row: {
          created_at: string
          created_by: string
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      early_access_leads: {
        Row: {
          city: string
          created_at: string
          email: string
          full_name: string
          id: string
          mobile_number: string
          state: string
          user_role: string
        }
        Insert: {
          city: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          mobile_number: string
          state: string
          user_role: string
        }
        Update: {
          city?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          mobile_number?: string
          state?: string
          user_role?: string
        }
        Relationships: []
      }
      factories: {
        Row: {
          address: string | null
          address_line_1: string | null
          address_line_2: string | null
          address_verified: boolean
          assigned_supervisor_id: string | null
          city: string | null
          created_at: string
          docs_verified: boolean
          documents_validated: boolean | null
          exterior_photos: Json | null
          factory_name: string | null
          gst_certificate_url: string | null
          gst_number: string | null
          gst_verified: boolean
          has_installation_team: boolean | null
          has_site_visit_team: boolean | null
          id: string
          interior_photos: Json | null
          machinery: Json | null
          machinery_photos: Json | null
          machinery_with_count: Json | null
          mapped_company_id: string | null
          onboarding_completed_at: string | null
          onboarding_stage: string
          pa_approved_at: string | null
          pa_review_notes: string | null
          pincode: string | null
          pm_email: string | null
          pm_name: string | null
          pm_phone: string | null
          poc_email: string | null
          poc_name: string | null
          poc_phone: string | null
          poc_verified: boolean
          procurement_email: string | null
          procurement_name: string | null
          procurement_phone: string | null
          rejected_reason: string | null
          scheduled_visit_date: string | null
          scheduled_visit_time: string | null
          site_visit_completed: boolean | null
          site_visit_completed_at: string | null
          ss_submitted_at: string | null
          ss_validation_notes: string | null
          stakeholder_email: string | null
          stakeholder_name: string | null
          stakeholder_phone: string | null
          state: string | null
          status: Database["public"]["Enums"]["factory_status"]
          updated_at: string
          user_id: string
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          address?: string | null
          address_line_1?: string | null
          address_line_2?: string | null
          address_verified?: boolean
          assigned_supervisor_id?: string | null
          city?: string | null
          created_at?: string
          docs_verified?: boolean
          documents_validated?: boolean | null
          exterior_photos?: Json | null
          factory_name?: string | null
          gst_certificate_url?: string | null
          gst_number?: string | null
          gst_verified?: boolean
          has_installation_team?: boolean | null
          has_site_visit_team?: boolean | null
          id?: string
          interior_photos?: Json | null
          machinery?: Json | null
          machinery_photos?: Json | null
          machinery_with_count?: Json | null
          mapped_company_id?: string | null
          onboarding_completed_at?: string | null
          onboarding_stage?: string
          pa_approved_at?: string | null
          pa_review_notes?: string | null
          pincode?: string | null
          pm_email?: string | null
          pm_name?: string | null
          pm_phone?: string | null
          poc_email?: string | null
          poc_name?: string | null
          poc_phone?: string | null
          poc_verified?: boolean
          procurement_email?: string | null
          procurement_name?: string | null
          procurement_phone?: string | null
          rejected_reason?: string | null
          scheduled_visit_date?: string | null
          scheduled_visit_time?: string | null
          site_visit_completed?: boolean | null
          site_visit_completed_at?: string | null
          ss_submitted_at?: string | null
          ss_validation_notes?: string | null
          stakeholder_email?: string | null
          stakeholder_name?: string | null
          stakeholder_phone?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["factory_status"]
          updated_at?: string
          user_id: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          address?: string | null
          address_line_1?: string | null
          address_line_2?: string | null
          address_verified?: boolean
          assigned_supervisor_id?: string | null
          city?: string | null
          created_at?: string
          docs_verified?: boolean
          documents_validated?: boolean | null
          exterior_photos?: Json | null
          factory_name?: string | null
          gst_certificate_url?: string | null
          gst_number?: string | null
          gst_verified?: boolean
          has_installation_team?: boolean | null
          has_site_visit_team?: boolean | null
          id?: string
          interior_photos?: Json | null
          machinery?: Json | null
          machinery_photos?: Json | null
          machinery_with_count?: Json | null
          mapped_company_id?: string | null
          onboarding_completed_at?: string | null
          onboarding_stage?: string
          pa_approved_at?: string | null
          pa_review_notes?: string | null
          pincode?: string | null
          pm_email?: string | null
          pm_name?: string | null
          pm_phone?: string | null
          poc_email?: string | null
          poc_name?: string | null
          poc_phone?: string | null
          poc_verified?: boolean
          procurement_email?: string | null
          procurement_name?: string | null
          procurement_phone?: string | null
          rejected_reason?: string | null
          scheduled_visit_date?: string | null
          scheduled_visit_time?: string | null
          site_visit_completed?: boolean | null
          site_visit_completed_at?: string | null
          ss_submitted_at?: string | null
          ss_validation_notes?: string | null
          stakeholder_email?: string | null
          stakeholder_name?: string | null
          stakeholder_phone?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["factory_status"]
          updated_at?: string
          user_id?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "factories_mapped_company_id_fkey"
            columns: ["mapped_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "factories_mapped_company_id_fkey"
            columns: ["mapped_company_id"]
            isOneToOne: false
            referencedRelation: "companies_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "factories_mapped_company_id_fkey"
            columns: ["mapped_company_id"]
            isOneToOne: false
            referencedRelation: "companies_public_branding"
            referencedColumns: ["id"]
          },
        ]
      }
      homeowner_album_images: {
        Row: {
          album_id: string
          created_at: string
          homeowner_id: string
          id: string
          image_url: string
          sort_order: number
          storage_path: string
          title: string
          updated_at: string
        }
        Insert: {
          album_id: string
          created_at?: string
          homeowner_id: string
          id?: string
          image_url: string
          sort_order?: number
          storage_path: string
          title?: string
          updated_at?: string
        }
        Update: {
          album_id?: string
          created_at?: string
          homeowner_id?: string
          id?: string
          image_url?: string
          sort_order?: number
          storage_path?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "homeowner_album_images_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "homeowner_albums"
            referencedColumns: ["id"]
          },
        ]
      }
      homeowner_albums: {
        Row: {
          category: Database["public"]["Enums"]["homeowner_album_category"]
          cover_image_url: string | null
          created_at: string
          homeowner_id: string
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          category?: Database["public"]["Enums"]["homeowner_album_category"]
          cover_image_url?: string | null
          created_at?: string
          homeowner_id: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          category?: Database["public"]["Enums"]["homeowner_album_category"]
          cover_image_url?: string | null
          created_at?: string
          homeowner_id?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      homeowner_properties: {
        Row: {
          address: string | null
          city: string
          configuration: string
          created_at: string
          floorplan_url: string | null
          homeowner_id: string
          id: string
          name: string
          possession_status: string
          property_type: string
          service_type: string
          state: string
          updated_at: string
        }
        Insert: {
          address?: string | null
          city?: string
          configuration?: string
          created_at?: string
          floorplan_url?: string | null
          homeowner_id: string
          id?: string
          name: string
          possession_status?: string
          property_type?: string
          service_type?: string
          state?: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          city?: string
          configuration?: string
          created_at?: string
          floorplan_url?: string | null
          homeowner_id?: string
          id?: string
          name?: string
          possession_status?: string
          property_type?: string
          service_type?: string
          state?: string
          updated_at?: string
        }
        Relationships: []
      }
      invoice_sequences: {
        Row: {
          created_at: string
          fiscal_year: string
          id: string
          last_number: number
          seller_key: string
          source_prefix: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          fiscal_year: string
          id?: string
          last_number?: number
          seller_key: string
          source_prefix?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          fiscal_year?: string
          id?: string
          last_number?: number
          seller_key?: string
          source_prefix?: string
          updated_at?: string
        }
        Relationships: []
      }
      invoices: {
        Row: {
          bank_account_details: Json | null
          billing_address: Json
          cgst_amount: number
          created_at: string
          created_by: string | null
          currency: string
          customer_email: string
          customer_gstin: string | null
          customer_id: string
          customer_name: string
          customer_phone: string | null
          discount_amount: number
          due_date: string | null
          id: string
          igst_amount: number
          invoice_date: string
          invoice_number: string
          line_items: Json
          notes: string | null
          packing_charges: number
          paid_at: string | null
          payment_link_id: string | null
          payment_link_short_url: string | null
          payment_link_url: string | null
          payment_method: string | null
          payment_methods: string[]
          payment_qr_data_url: string | null
          payment_reference: string | null
          pdf_storage_path: string | null
          pdf_url: string | null
          round_off: number
          seller_company_id: string | null
          seller_snapshot: Json
          sgst_amount: number
          shipping_address: Json
          source_id: string | null
          source_metadata: Json | null
          source_prefix: string | null
          source_type: string
          status: string
          subtotal: number
          taxable_amount: number
          total_amount: number
          transport_charges: number
          updated_at: string
        }
        Insert: {
          bank_account_details?: Json | null
          billing_address: Json
          cgst_amount?: number
          created_at?: string
          created_by?: string | null
          currency?: string
          customer_email: string
          customer_gstin?: string | null
          customer_id: string
          customer_name: string
          customer_phone?: string | null
          discount_amount?: number
          due_date?: string | null
          id?: string
          igst_amount?: number
          invoice_date?: string
          invoice_number: string
          line_items?: Json
          notes?: string | null
          packing_charges?: number
          paid_at?: string | null
          payment_link_id?: string | null
          payment_link_short_url?: string | null
          payment_link_url?: string | null
          payment_method?: string | null
          payment_methods?: string[]
          payment_qr_data_url?: string | null
          payment_reference?: string | null
          pdf_storage_path?: string | null
          pdf_url?: string | null
          round_off?: number
          seller_company_id?: string | null
          seller_snapshot: Json
          sgst_amount?: number
          shipping_address: Json
          source_id?: string | null
          source_metadata?: Json | null
          source_prefix?: string | null
          source_type: string
          status?: string
          subtotal?: number
          taxable_amount?: number
          total_amount?: number
          transport_charges?: number
          updated_at?: string
        }
        Update: {
          bank_account_details?: Json | null
          billing_address?: Json
          cgst_amount?: number
          created_at?: string
          created_by?: string | null
          currency?: string
          customer_email?: string
          customer_gstin?: string | null
          customer_id?: string
          customer_name?: string
          customer_phone?: string | null
          discount_amount?: number
          due_date?: string | null
          id?: string
          igst_amount?: number
          invoice_date?: string
          invoice_number?: string
          line_items?: Json
          notes?: string | null
          packing_charges?: number
          paid_at?: string | null
          payment_link_id?: string | null
          payment_link_short_url?: string | null
          payment_link_url?: string | null
          payment_method?: string | null
          payment_methods?: string[]
          payment_qr_data_url?: string | null
          payment_reference?: string | null
          pdf_storage_path?: string | null
          pdf_url?: string | null
          round_off?: number
          seller_company_id?: string | null
          seller_snapshot?: Json
          sgst_amount?: number
          shipping_address?: Json
          source_id?: string | null
          source_metadata?: Json | null
          source_prefix?: string | null
          source_type?: string
          status?: string
          subtotal?: number
          taxable_amount?: number
          total_amount?: number
          transport_charges?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_seller_company_id_fkey"
            columns: ["seller_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_seller_company_id_fkey"
            columns: ["seller_company_id"]
            isOneToOne: false
            referencedRelation: "companies_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_seller_company_id_fkey"
            columns: ["seller_company_id"]
            isOneToOne: false
            referencedRelation: "companies_public_branding"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_purchases: {
        Row: {
          coins_spent: number
          created_at: string
          designer_id: string
          id: string
          lead_id: string
        }
        Insert: {
          coins_spent: number
          created_at?: string
          designer_id: string
          id?: string
          lead_id: string
        }
        Update: {
          coins_spent?: number
          created_at?: string
          designer_id?: string
          id?: string
          lead_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_purchases_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: true
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_purchases_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: true
            referencedRelation: "leads_marketplace"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          budget: string
          city: string
          configuration: string
          contact: string
          cost_in_coins: number
          created_at: string
          email: string
          id: string
          mobile_country_code: string
          name: string
          possession_status: string
          project_name: string
          project_timeline: string
          property_type: string
          purchased_at: string | null
          purchased_by: string | null
          requirements: string
          salutation: string
          service_type: string
          state: string
          status: string
          updated_at: string
          whatsapp: string
          whatsapp_country_code: string
        }
        Insert: {
          budget?: string
          city?: string
          configuration?: string
          contact: string
          cost_in_coins?: number
          created_at?: string
          email: string
          id?: string
          mobile_country_code?: string
          name: string
          possession_status?: string
          project_name: string
          project_timeline?: string
          property_type?: string
          purchased_at?: string | null
          purchased_by?: string | null
          requirements?: string
          salutation?: string
          service_type?: string
          state?: string
          status?: string
          updated_at?: string
          whatsapp?: string
          whatsapp_country_code?: string
        }
        Update: {
          budget?: string
          city?: string
          configuration?: string
          contact?: string
          cost_in_coins?: number
          created_at?: string
          email?: string
          id?: string
          mobile_country_code?: string
          name?: string
          possession_status?: string
          project_name?: string
          project_timeline?: string
          property_type?: string
          purchased_at?: string | null
          purchased_by?: string | null
          requirements?: string
          salutation?: string
          service_type?: string
          state?: string
          status?: string
          updated_at?: string
          whatsapp?: string
          whatsapp_country_code?: string
        }
        Relationships: []
      }
      meeting_participants: {
        Row: {
          confirmed: boolean
          created_at: string
          id: string
          meeting_id: string
          role: string
          user_id: string
        }
        Insert: {
          confirmed?: boolean
          created_at?: string
          id?: string
          meeting_id: string
          role?: string
          user_id: string
        }
        Update: {
          confirmed?: boolean
          created_at?: string
          id?: string
          meeting_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "meeting_participants_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      meetings: {
        Row: {
          agenda: string | null
          created_at: string
          created_by: string
          duration_minutes: number
          id: string
          meeting_type: Database["public"]["Enums"]["meeting_type"]
          notes: string | null
          project_id: string | null
          scheduled_date: string
          scheduled_time: string
          status: Database["public"]["Enums"]["meeting_status"]
          title: string
          updated_at: string
          zoom_join_url: string | null
          zoom_meeting_id: string | null
          zoom_password: string | null
          zoom_start_url: string | null
        }
        Insert: {
          agenda?: string | null
          created_at?: string
          created_by: string
          duration_minutes?: number
          id?: string
          meeting_type: Database["public"]["Enums"]["meeting_type"]
          notes?: string | null
          project_id?: string | null
          scheduled_date: string
          scheduled_time: string
          status?: Database["public"]["Enums"]["meeting_status"]
          title: string
          updated_at?: string
          zoom_join_url?: string | null
          zoom_meeting_id?: string | null
          zoom_password?: string | null
          zoom_start_url?: string | null
        }
        Update: {
          agenda?: string | null
          created_at?: string
          created_by?: string
          duration_minutes?: number
          id?: string
          meeting_type?: Database["public"]["Enums"]["meeting_type"]
          notes?: string | null
          project_id?: string | null
          scheduled_date?: string
          scheduled_time?: string
          status?: Database["public"]["Enums"]["meeting_status"]
          title?: string
          updated_at?: string
          zoom_join_url?: string | null
          zoom_meeting_id?: string | null
          zoom_password?: string | null
          zoom_start_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "meetings_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          created_at: string
          id: string
          receiver_id: string
          sender_id: string
          status: string
          updated_at: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          receiver_id: string
          sender_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          receiver_id?: string
          sender_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          category: string
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          metadata: Json
          read_at: string | null
          related_id: string | null
          related_type: string | null
          title: string
          user_id: string
        }
        Insert: {
          body?: string
          category?: string
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          metadata?: Json
          read_at?: string | null
          related_id?: string | null
          related_type?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          category?: string
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          metadata?: Json
          read_at?: string | null
          related_id?: string | null
          related_type?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      otp_verifications: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          identifier: string
          otp: string | null
          otp_hash: string | null
          type: string
          verified: boolean
        }
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          identifier: string
          otp?: string | null
          otp_hash?: string | null
          type: string
          verified?: boolean
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          identifier?: string
          otp?: string | null
          otp_hash?: string | null
          type?: string
          verified?: boolean
        }
        Relationships: []
      }
      payment_gateway_configs: {
        Row: {
          created_at: string
          created_by: string
          environment: string
          id: string
          is_active: boolean
          last_transaction_at: string | null
          name: string
          provider: string
          public_key: string
          secret_key: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          environment?: string
          id?: string
          is_active?: boolean
          last_transaction_at?: string | null
          name: string
          provider: string
          public_key?: string
          secret_key?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          environment?: string
          id?: string
          is_active?: boolean
          last_transaction_at?: string | null
          name?: string
          provider?: string
          public_key?: string
          secret_key?: string
          updated_at?: string
        }
        Relationships: []
      }
      payment_requests: {
        Row: {
          amount: number
          created_at: string
          currency: string
          id: string
          invoice_id: string | null
          last_reminded_at: string | null
          milestone_id: string
          milestone_name: string
          milestone_sequence: number
          notes: string | null
          paid_at: string | null
          project_id: string
          requested_at: string
          requested_by: string
          status: string
          updated_at: string
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          id?: string
          invoice_id?: string | null
          last_reminded_at?: string | null
          milestone_id: string
          milestone_name: string
          milestone_sequence?: number
          notes?: string | null
          paid_at?: string | null
          project_id: string
          requested_at?: string
          requested_by: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          invoice_id?: string | null
          last_reminded_at?: string | null
          milestone_id?: string
          milestone_name?: string
          milestone_sequence?: number
          notes?: string | null
          paid_at?: string | null
          project_id?: string
          requested_at?: string
          requested_by?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_requests_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_requests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_seller_config: {
        Row: {
          address: string
          billing_email: string
          brand_name: string
          created_at: string
          gst_number: string
          hsn_sac_default: string | null
          id: string
          is_default: boolean
          legal_name: string
          logo_url: string | null
          pan_number: string | null
          state: string
          state_code: string
          updated_at: string
        }
        Insert: {
          address?: string
          billing_email?: string
          brand_name?: string
          created_at?: string
          gst_number?: string
          hsn_sac_default?: string | null
          id?: string
          is_default?: boolean
          legal_name?: string
          logo_url?: string | null
          pan_number?: string | null
          state?: string
          state_code?: string
          updated_at?: string
        }
        Update: {
          address?: string
          billing_email?: string
          brand_name?: string
          created_at?: string
          gst_number?: string
          hsn_sac_default?: string | null
          id?: string
          is_default?: boolean
          legal_name?: string
          logo_url?: string | null
          pan_number?: string | null
          state?: string
          state_code?: string
          updated_at?: string
        }
        Relationships: []
      }
      pricing_engine_accessories: {
        Row: {
          accessory_name: string
          category: string
          company_id: string | null
          created_at: string
          id: string
          is_active: boolean
          price: number
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          accessory_name: string
          category: string
          company_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          price?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          accessory_name?: string
          category?: string
          company_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          price?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      pricing_engine_manual: {
        Row: {
          category: string
          company_id: string | null
          created_at: string
          id: string
          is_active: boolean
          price: number
          unit_name: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          category: string
          company_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          price?: number
          unit_name: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          category?: string
          company_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          price?: number
          unit_name?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      pricing_engine_modular: {
        Row: {
          category: string
          company_id: string | null
          core_material: string
          created_at: string
          finisher_material: string
          hardware: string
          id: string
          is_active: boolean
          price_per_sqft: number
          unit_type: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          category: string
          company_id?: string | null
          core_material: string
          created_at?: string
          finisher_material: string
          hardware: string
          id?: string
          is_active?: boolean
          price_per_sqft?: number
          unit_type: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          category?: string
          company_id?: string | null
          core_material?: string
          created_at?: string
          finisher_material?: string
          hardware?: string
          id?: string
          is_active?: boolean
          price_per_sqft?: number
          unit_type?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      pricing_engine_non_modular: {
        Row: {
          category: string
          company_id: string | null
          created_at: string
          finish: string
          id: string
          is_active: boolean
          price_per_sqft: number
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          category: string
          company_id?: string | null
          created_at?: string
          finish: string
          id?: string
          is_active?: boolean
          price_per_sqft?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          category?: string
          company_id?: string | null
          created_at?: string
          finish?: string
          id?: string
          is_active?: boolean
          price_per_sqft?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      product_reviews: {
        Row: {
          body: string
          created_at: string
          id: string
          product_id: string
          rating: number
          title: string
          updated_at: string
          user_id: string
          verified_purchase: boolean
        }
        Insert: {
          body?: string
          created_at?: string
          id?: string
          product_id: string
          rating: number
          title?: string
          updated_at?: string
          user_id: string
          verified_purchase?: boolean
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          product_id?: string
          rating?: number
          title?: string
          updated_at?: string
          user_id?: string
          verified_purchase?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "product_reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "store_products"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          city: string
          company_id: string | null
          created_at: string
          design_expertise: string[]
          email: string
          first_name: string
          id: string
          is_freelancer: boolean | null
          is_restricted: boolean
          last_name: string
          mobile_country_code: string
          mobile_number: string
          restricted_at: string | null
          restricted_reason: string | null
          serviceable_cities: string[]
          updated_at: string
          welcome_email_sent_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          city: string
          company_id?: string | null
          created_at?: string
          design_expertise?: string[]
          email: string
          first_name: string
          id: string
          is_freelancer?: boolean | null
          is_restricted?: boolean
          last_name: string
          mobile_country_code?: string
          mobile_number: string
          restricted_at?: string | null
          restricted_reason?: string | null
          serviceable_cities?: string[]
          updated_at?: string
          welcome_email_sent_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          city?: string
          company_id?: string | null
          created_at?: string
          design_expertise?: string[]
          email?: string
          first_name?: string
          id?: string
          is_freelancer?: boolean | null
          is_restricted?: boolean
          last_name?: string
          mobile_country_code?: string
          mobile_number?: string
          restricted_at?: string | null
          restricted_reason?: string | null
          serviceable_cities?: string[]
          updated_at?: string
          welcome_email_sent_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies_public_branding"
            referencedColumns: ["id"]
          },
        ]
      }
      project_roadmap_stages: {
        Row: {
          created_at: string
          id: string
          project_id: string
          stage_id: string
          stage_name: string
          stage_status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          project_id: string
          stage_id: string
          stage_name: string
          stage_status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          project_id?: string
          stage_id?: string
          stage_name?: string
          stage_status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_roadmap_stages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_roadmap_substages: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          project_id: string
          stage_id: string
          status: string
          substage_id: string
          substage_name: string
          updated_at: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          project_id: string
          stage_id: string
          status?: string
          substage_id: string
          substage_name: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          project_id?: string
          stage_id?: string
          status?: string
          substage_id?: string
          substage_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_roadmap_substages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          city: string
          configuration: string
          created_at: string
          customer_name: string
          designer_id: string
          eta: string
          factory_id: string | null
          homeowner_id: string
          id: string
          progress: number
          project_id: string
          project_manager_id: string | null
          property_name: string
          site_supervisor_id: string | null
          start_date: string
          status: string
          updated_at: string
        }
        Insert: {
          city: string
          configuration: string
          created_at?: string
          customer_name: string
          designer_id: string
          eta: string
          factory_id?: string | null
          homeowner_id: string
          id?: string
          progress?: number
          project_id: string
          project_manager_id?: string | null
          property_name: string
          site_supervisor_id?: string | null
          start_date: string
          status?: string
          updated_at?: string
        }
        Update: {
          city?: string
          configuration?: string
          created_at?: string
          customer_name?: string
          designer_id?: string
          eta?: string
          factory_id?: string | null
          homeowner_id?: string
          id?: string
          progress?: number
          project_id?: string
          project_manager_id?: string | null
          property_name?: string
          site_supervisor_id?: string | null
          start_date?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      promo_codes: {
        Row: {
          applicable_services: string[]
          applicable_to: string
          code: string
          created_at: string
          created_by: string
          currency: string
          description: string
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean
          max_discount_amount: number | null
          min_order_value: number | null
          per_user_limit: number
          starts_at: string
          updated_at: string
          usage_count: number
          usage_limit: number | null
        }
        Insert: {
          applicable_services?: string[]
          applicable_to?: string
          code: string
          created_at?: string
          created_by: string
          currency?: string
          description?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_discount_amount?: number | null
          min_order_value?: number | null
          per_user_limit?: number
          starts_at?: string
          updated_at?: string
          usage_count?: number
          usage_limit?: number | null
        }
        Update: {
          applicable_services?: string[]
          applicable_to?: string
          code?: string
          created_at?: string
          created_by?: string
          currency?: string
          description?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_discount_amount?: number | null
          min_order_value?: number | null
          per_user_limit?: number
          starts_at?: string
          updated_at?: string
          usage_count?: number
          usage_limit?: number | null
        }
        Relationships: []
      }
      referral_codes: {
        Row: {
          assigned_to_email: string
          assigned_to_name: string
          assigned_to_role: string
          assigned_to_user_id: string | null
          code: string
          created_at: string
          created_by: string
          currency: string
          description: string
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean
          max_uses: number | null
          starts_at: string
          updated_at: string
          usage_count: number
        }
        Insert: {
          assigned_to_email?: string
          assigned_to_name?: string
          assigned_to_role?: string
          assigned_to_user_id?: string | null
          code: string
          created_at?: string
          created_by: string
          currency?: string
          description?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          starts_at?: string
          updated_at?: string
          usage_count?: number
        }
        Update: {
          assigned_to_email?: string
          assigned_to_name?: string
          assigned_to_role?: string
          assigned_to_user_id?: string | null
          code?: string
          created_at?: string
          created_by?: string
          currency?: string
          description?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          starts_at?: string
          updated_at?: string
          usage_count?: number
        }
        Relationships: []
      }
      referral_conversions: {
        Row: {
          created_at: string
          currency: string
          discount_applied: number
          id: string
          notes: string
          order_id: string
          order_value: number
          referral_code_id: string
          referred_user_email: string
          referred_user_id: string | null
          referred_user_name: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          currency?: string
          discount_applied?: number
          id?: string
          notes?: string
          order_id?: string
          order_value?: number
          referral_code_id: string
          referred_user_email?: string
          referred_user_id?: string | null
          referred_user_name?: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          discount_applied?: number
          id?: string
          notes?: string
          order_id?: string
          order_value?: number
          referral_code_id?: string
          referred_user_email?: string
          referred_user_id?: string | null
          referred_user_name?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_conversions_referral_code_id_fkey"
            columns: ["referral_code_id"]
            isOneToOne: false
            referencedRelation: "referral_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      store_products: {
        Row: {
          additional_images: string[] | null
          brand: string
          category: Database["public"]["Enums"]["store_category"]
          city_pricing: Json
          compare_at_price: number | null
          created_at: string
          created_by: string | null
          currency: string
          delivery: Json
          description: string
          dimensions: Json
          handle: string
          highlights: Json
          id: string
          image_url: string
          in_stock: boolean
          installation: Json
          is_active: boolean
          options: Json | null
          policies: Json
          price: number
          product_type: string
          service_cities: string[]
          short_description: string
          sku: string | null
          specifications: Json
          subcategory: string
          tags: string[] | null
          title: string
          updated_at: string
          variants: Json | null
          video_url: string
          warranty: Json
        }
        Insert: {
          additional_images?: string[] | null
          brand?: string
          category: Database["public"]["Enums"]["store_category"]
          city_pricing?: Json
          compare_at_price?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string
          delivery?: Json
          description?: string
          dimensions?: Json
          handle: string
          highlights?: Json
          id?: string
          image_url?: string
          in_stock?: boolean
          installation?: Json
          is_active?: boolean
          options?: Json | null
          policies?: Json
          price?: number
          product_type?: string
          service_cities?: string[]
          short_description?: string
          sku?: string | null
          specifications?: Json
          subcategory?: string
          tags?: string[] | null
          title: string
          updated_at?: string
          variants?: Json | null
          video_url?: string
          warranty?: Json
        }
        Update: {
          additional_images?: string[] | null
          brand?: string
          category?: Database["public"]["Enums"]["store_category"]
          city_pricing?: Json
          compare_at_price?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string
          delivery?: Json
          description?: string
          dimensions?: Json
          handle?: string
          highlights?: Json
          id?: string
          image_url?: string
          in_stock?: boolean
          installation?: Json
          is_active?: boolean
          options?: Json | null
          policies?: Json
          price?: number
          product_type?: string
          service_cities?: string[]
          short_description?: string
          sku?: string | null
          specifications?: Json
          subcategory?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
          variants?: Json | null
          video_url?: string
          warranty?: Json
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          company_id: string | null
          created_at: string
          department: Database["public"]["Enums"]["support_ticket_department"]
          description: string
          id: string
          priority: Database["public"]["Enums"]["support_ticket_priority"]
          resolution_notes: string | null
          status: Database["public"]["Enums"]["support_ticket_status"]
          subject: string
          ticket_id: string
          ticket_type: Database["public"]["Enums"]["support_ticket_type"]
          updated_at: string
          user_id: string
        }
        Insert: {
          assigned_to?: string | null
          company_id?: string | null
          created_at?: string
          department?: Database["public"]["Enums"]["support_ticket_department"]
          description: string
          id?: string
          priority?: Database["public"]["Enums"]["support_ticket_priority"]
          resolution_notes?: string | null
          status?: Database["public"]["Enums"]["support_ticket_status"]
          subject: string
          ticket_id: string
          ticket_type?: Database["public"]["Enums"]["support_ticket_type"]
          updated_at?: string
          user_id: string
        }
        Update: {
          assigned_to?: string | null
          company_id?: string | null
          created_at?: string
          department?: Database["public"]["Enums"]["support_ticket_department"]
          description?: string
          id?: string
          priority?: Database["public"]["Enums"]["support_ticket_priority"]
          resolution_notes?: string | null
          status?: Database["public"]["Enums"]["support_ticket_status"]
          subject?: string
          ticket_id?: string
          ticket_type?: Database["public"]["Enums"]["support_ticket_type"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ticket_notes: {
        Row: {
          author_id: string
          content: string | null
          created_at: string
          id: string
          metadata: Json | null
          note_type: Database["public"]["Enums"]["ticket_note_type"]
          ticket_id: string
        }
        Insert: {
          author_id: string
          content?: string | null
          created_at?: string
          id?: string
          metadata?: Json | null
          note_type: Database["public"]["Enums"]["ticket_note_type"]
          ticket_id: string
        }
        Update: {
          author_id?: string
          content?: string | null
          created_at?: string
          id?: string
          metadata?: Json | null
          note_type?: Database["public"]["Enums"]["ticket_note_type"]
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_notes_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      user_documents: {
        Row: {
          created_at: string
          file_name: string
          file_size: number | null
          file_url: string
          id: string
          mime_type: string | null
          parent_document_id: string | null
          project_id: string | null
          title: string
          updated_at: string
          user_id: string
          version: number
        }
        Insert: {
          created_at?: string
          file_name: string
          file_size?: number | null
          file_url: string
          id?: string
          mime_type?: string | null
          parent_document_id?: string | null
          project_id?: string | null
          title: string
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size?: number | null
          file_url?: string
          id?: string
          mime_type?: string | null
          parent_document_id?: string | null
          project_id?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "user_documents_parent_document_id_fkey"
            columns: ["parent_document_id"]
            isOneToOne: false
            referencedRelation: "user_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      companies_public: {
        Row: {
          brand_name: string | null
          created_at: string | null
          id: string | null
          logo_url: string | null
          name: string | null
          serviceable_cities: string[] | null
          slug: string | null
          status: string | null
          subscription_plan: string | null
        }
        Insert: {
          brand_name?: string | null
          created_at?: string | null
          id?: string | null
          logo_url?: string | null
          name?: string | null
          serviceable_cities?: string[] | null
          slug?: string | null
          status?: string | null
          subscription_plan?: string | null
        }
        Update: {
          brand_name?: string | null
          created_at?: string | null
          id?: string | null
          logo_url?: string | null
          name?: string | null
          serviceable_cities?: string[] | null
          slug?: string | null
          status?: string | null
          subscription_plan?: string | null
        }
        Relationships: []
      }
      companies_public_branding: {
        Row: {
          brand_name: string | null
          id: string | null
          invoice_logo_url: string | null
          logo_url: string | null
          name: string | null
          slug: string | null
          status: string | null
        }
        Insert: {
          brand_name?: string | null
          id?: string | null
          invoice_logo_url?: string | null
          logo_url?: string | null
          name?: string | null
          slug?: string | null
          status?: string | null
        }
        Update: {
          brand_name?: string | null
          id?: string | null
          invoice_logo_url?: string | null
          logo_url?: string | null
          name?: string | null
          slug?: string | null
          status?: string | null
        }
        Relationships: []
      }
      leads_marketplace: {
        Row: {
          budget: string | null
          city: string | null
          configuration: string | null
          contact: string | null
          cost_in_coins: number | null
          created_at: string | null
          email: string | null
          id: string | null
          mobile_country_code: string | null
          name: string | null
          possession_status: string | null
          project_name: string | null
          project_timeline: string | null
          property_type: string | null
          purchased_at: string | null
          purchased_by: string | null
          requirements: string | null
          salutation: string | null
          service_type: string | null
          state: string | null
          status: string | null
          updated_at: string | null
          whatsapp: string | null
          whatsapp_country_code: string | null
        }
        Insert: {
          budget?: string | null
          city?: string | null
          configuration?: string | null
          contact?: never
          cost_in_coins?: number | null
          created_at?: string | null
          email?: never
          id?: string | null
          mobile_country_code?: never
          name?: never
          possession_status?: string | null
          project_name?: string | null
          project_timeline?: string | null
          property_type?: string | null
          purchased_at?: string | null
          purchased_by?: string | null
          requirements?: string | null
          salutation?: string | null
          service_type?: string | null
          state?: string | null
          status?: string | null
          updated_at?: string | null
          whatsapp?: never
          whatsapp_country_code?: never
        }
        Update: {
          budget?: string | null
          city?: string | null
          configuration?: string | null
          contact?: never
          cost_in_coins?: number | null
          created_at?: string | null
          email?: never
          id?: string | null
          mobile_country_code?: never
          name?: never
          possession_status?: string | null
          project_name?: string | null
          project_timeline?: string | null
          property_type?: string | null
          purchased_at?: string | null
          purchased_by?: string | null
          requirements?: string | null
          salutation?: string | null
          service_type?: string | null
          state?: string | null
          status?: string | null
          updated_at?: string | null
          whatsapp?: never
          whatsapp_country_code?: never
        }
        Relationships: []
      }
      platform_seller_public: {
        Row: {
          address: string | null
          billing_email: string | null
          brand_name: string | null
          id: string | null
          is_default: boolean | null
          legal_name: string | null
          logo_url: string | null
          state: string | null
          state_code: string | null
        }
        Insert: {
          address?: string | null
          billing_email?: string | null
          brand_name?: string | null
          id?: string | null
          is_default?: boolean | null
          legal_name?: string | null
          logo_url?: string | null
          state?: string | null
          state_code?: string | null
        }
        Update: {
          address?: string | null
          billing_email?: string | null
          brand_name?: string | null
          id?: string | null
          is_default?: boolean | null
          legal_name?: string | null
          logo_url?: string | null
          state?: string | null
          state_code?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      create_notification: {
        Args: {
          _body: string
          _category: string
          _link: string
          _metadata?: Json
          _related_id: string
          _related_type: string
          _title: string
          _user_id: string
        }
        Returns: string
      }
      deduct_ai_credits: {
        Args: { _amount: number; _user_id: string }
        Returns: Json
      }
      generate_invoice_number: {
        Args: { _seller_key: string; _source_prefix: string }
        Returns: string
      }
      get_company_branding: {
        Args: { _slug: string }
        Returns: {
          brand_name: string
          domain: string
          id: string
          logo_url: string
          name: string
          slug: string
          status: string
        }[]
      }
      get_early_access_count: { Args: never; Returns: number }
      get_marketplace_leads: {
        Args: never
        Returns: {
          budget: string
          city: string
          configuration: string
          cost_in_coins: number
          created_at: string
          id: string
          possession_status: string
          project_name: string
          project_timeline: string
          property_type: string
          requirements: string
          salutation: string
          service_type: string
          state: string
          status: string
          updated_at: string
        }[]
      }
      get_product_rating_summary: {
        Args: { _product_id: string }
        Returns: Json
      }
      get_project_admin_company: {
        Args: never
        Returns: {
          billing_email: string
          brand_name: string
          company_code: string
          created_at: string
          created_by: string
          domain: string
          gst_number: string
          id: string
          invoice_logo_url: string
          logo_url: string
          mapped_gateway_id: string
          name: string
          poc_email: string
          poc_name: string
          poc_phone: string
          project_admin_email: string
          registered_address: string
          serviceable_cities: string[]
          slug: string
          status: string
          subscription_plan: string
          updated_at: string
          zoom_license: string
        }[]
      }
      get_public_designer_profile: {
        Args: { _designer_id: string }
        Returns: {
          avatar_url: string
          city: string
          company_id: string
          created_at: string
          design_expertise: string[]
          first_name: string
          id: string
          is_freelancer: boolean
          last_name: string
          serviceable_cities: string[]
        }[]
      }
      get_public_designer_profiles: {
        Args: never
        Returns: {
          avatar_url: string
          city: string
          company_id: string
          created_at: string
          design_expertise: string[]
          first_name: string
          id: string
          is_freelancer: boolean
          last_name: string
          serviceable_cities: string[]
        }[]
      }
      get_super_admin_companies: {
        Args: never
        Returns: {
          billing_email: string
          brand_name: string
          company_code: string
          created_at: string
          created_by: string
          domain: string
          gst_number: string
          id: string
          invoice_logo_url: string
          logo_url: string
          mapped_gateway_id: string
          member_count: number
          name: string
          poc_email: string
          poc_name: string
          poc_phone: string
          project_admin_email: string
          registered_address: string
          serviceable_cities: string[]
          slug: string
          status: string
          subscription_plan: string
          updated_at: string
          zoom_license: string
        }[]
      }
      get_user_company_ids: { Args: { _user_id: string }; Returns: string[] }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      init_my_designer_subscription: { Args: never; Returns: Json }
      init_my_designer_wallet: { Args: never; Returns: Json }
      initialize_company_pricing: {
        Args: { _company_id: string; _source: string }
        Returns: Json
      }
      is_company_admin: {
        Args: { _company_id: string; _user_id: string }
        Returns: boolean
      }
      is_internal_role: {
        Args: { _role: Database["public"]["Enums"]["app_role"] }
        Returns: boolean
      }
      is_project_admin_for_company: {
        Args: { _company_id: string; _user_id: string }
        Returns: boolean
      }
      purchase_leads: {
        Args: { _designer_id: string; _lead_ids: string[] }
        Returns: Json
      }
      reset_company_pricing: { Args: { _company_id: string }; Returns: Json }
      reset_homeowner_free_credits: { Args: never; Returns: Json }
      resolve_ticket_support_user: { Args: { _user_id: string }; Returns: Json }
      user_in_project: {
        Args: { _project_id: string; _user_id: string }
        Returns: boolean
      }
      user_owns_boq_quote: { Args: { _quote_id: string }; Returns: boolean }
      user_owns_boq_room: { Args: { _room_id: string }; Returns: boolean }
      user_owns_boq_scope: { Args: { _scope_id: string }; Returns: boolean }
      user_owns_scene: { Args: { _scene_id: string }; Returns: boolean }
    }
    Enums: {
      app_role:
        | "homeowner"
        | "designer"
        | "factory"
        | "super_admin"
        | "accounts"
        | "project_manager"
        | "site_supervisor"
        | "sales"
        | "support"
        | "project_admin"
        | "marketing"
      credit_package_type: "ai_credits" | "ik_coins"
      designer_plan: "free" | "pro" | "pro_plus"
      factory_status:
        | "onboarding"
        | "verification_pending"
        | "live"
        | "suspended"
      homeowner_album_category: "render" | "moodboard" | "favorite"
      meeting_status: "scheduled" | "in_progress" | "completed" | "cancelled"
      meeting_type:
        | "consultation_online"
        | "consultation_in_person"
        | "vastu_consultation"
        | "ops_meet"
        | "support_call"
        | "webinar"
        | "training"
        | "internal"
      store_category:
        | "furniture"
        | "hardware"
        | "furnishings"
        | "surfaces"
        | "electrical"
        | "lights"
        | "appliances"
      support_ticket_department:
        | "billing"
        | "technical"
        | "design"
        | "account"
        | "project"
        | "general"
      support_ticket_priority: "low" | "medium" | "high" | "critical"
      support_ticket_status: "open" | "in_progress" | "resolved" | "closed"
      support_ticket_type:
        | "support_request"
        | "bug_report"
        | "feature_request"
        | "feedback"
      ticket_note_type:
        | "internal_note"
        | "customer_response"
        | "status_change"
        | "assignment"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "homeowner",
        "designer",
        "factory",
        "super_admin",
        "accounts",
        "project_manager",
        "site_supervisor",
        "sales",
        "support",
        "project_admin",
        "marketing",
      ],
      credit_package_type: ["ai_credits", "ik_coins"],
      designer_plan: ["free", "pro", "pro_plus"],
      factory_status: [
        "onboarding",
        "verification_pending",
        "live",
        "suspended",
      ],
      homeowner_album_category: ["render", "moodboard", "favorite"],
      meeting_status: ["scheduled", "in_progress", "completed", "cancelled"],
      meeting_type: [
        "consultation_online",
        "consultation_in_person",
        "vastu_consultation",
        "ops_meet",
        "support_call",
        "webinar",
        "training",
        "internal",
      ],
      store_category: [
        "furniture",
        "hardware",
        "furnishings",
        "surfaces",
        "electrical",
        "lights",
        "appliances",
      ],
      support_ticket_department: [
        "billing",
        "technical",
        "design",
        "account",
        "project",
        "general",
      ],
      support_ticket_priority: ["low", "medium", "high", "critical"],
      support_ticket_status: ["open", "in_progress", "resolved", "closed"],
      support_ticket_type: [
        "support_request",
        "bug_report",
        "feature_request",
        "feedback",
      ],
      ticket_note_type: [
        "internal_note",
        "customer_response",
        "status_change",
        "assignment",
      ],
    },
  },
} as const
