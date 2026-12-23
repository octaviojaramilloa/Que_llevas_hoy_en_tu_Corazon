// Archivo generado automáticamente desde Supabase (no editar a mano).
// Para regenerarlo después de una migración, pedirle a Claude "regenera los tipos de Supabase".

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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      conexiones: {
        Row: {
          desde_ref: string
          es_lectura_de_tradicion: boolean
          estado: Database["public"]["Enums"]["estado_contenido"]
          hasta_ref: string
          id: number
          libro_id: number
          nota: string
          orden: number
          tipo: Database["public"]["Enums"]["tipo_conexion"]
        }
        ComputedFields: never
        Insert: {
          desde_ref: string
          es_lectura_de_tradicion?: boolean
          estado?: Database["public"]["Enums"]["estado_contenido"]
          hasta_ref: string
          id?: never
          libro_id: number
          nota: string
          orden: number
          tipo: Database["public"]["Enums"]["tipo_conexion"]
        }
        Update: {
          desde_ref?: string
          es_lectura_de_tradicion?: boolean
          estado?: Database["public"]["Enums"]["estado_contenido"]
          hasta_ref?: string
          id?: never
          libro_id?: number
          nota?: string
          orden?: number
          tipo?: Database["public"]["Enums"]["tipo_conexion"]
        }
        Relationships: [
          {
            foreignKeyName: "conexiones_libro_id_fkey"
            columns: ["libro_id"]
            isOneToOne: false
            referencedRelation: "libros"
            referencedColumns: ["id"]
          },
        ]
      }
      estadisticas_temas: {
        Row: {
          actualizado: string
          cantidad: number
          tema: string
        }
        ComputedFields: never
        Insert: {
          actualizado?: string
          cantidad?: number
          tema: string
        }
        Update: {
          actualizado?: string
          cantidad?: number
          tema?: string
        }
        Relationships: []
      }
      ficha_cajas: {
        Row: {
          contenido: NonNullable<Json>
          estado: Database["public"]["Enums"]["estado_contenido"]
          id: number
          libro_id: number
          orden: number
          titulo: string
        }
        ComputedFields: never
        Insert: {
          contenido: NonNullable<Json>
          estado?: Database["public"]["Enums"]["estado_contenido"]
          id?: never
          libro_id: number
          orden: number
          titulo: string
        }
        Update: {
          contenido?: NonNullable<Json>
          estado?: Database["public"]["Enums"]["estado_contenido"]
          id?: never
          libro_id?: number
          orden?: number
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "ficha_cajas_libro_id_fkey"
            columns: ["libro_id"]
            isOneToOne: false
            referencedRelation: "libros"
            referencedColumns: ["id"]
          },
        ]
      }
      lecciones: {
        Row: {
          estado: Database["public"]["Enums"]["estado_contenido"]
          id: number
          idea: string
          libro_id: number
          oracion: string
          orden: number
          pregunta: string
          referencias: string[]
          titulo: string
        }
        ComputedFields: never
        Insert: {
          estado?: Database["public"]["Enums"]["estado_contenido"]
          id?: never
          idea: string
          libro_id: number
          oracion: string
          orden: number
          pregunta: string
          referencias: string[]
          titulo: string
        }
        Update: {
          estado?: Database["public"]["Enums"]["estado_contenido"]
          id?: never
          idea?: string
          libro_id?: number
          oracion?: string
          orden?: number
          pregunta?: string
          referencias?: string[]
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "lecciones_libro_id_fkey"
            columns: ["libro_id"]
            isOneToOne: false
            referencedRelation: "libros"
            referencedColumns: ["id"]
          },
        ]
      }
      libro_breve: {
        Row: {
          ensenanzas: string[]
          epoca: string
          estado: Database["public"]["Enums"]["estado_contenido"]
          libro_id: number
          participantes: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          ensenanzas: string[]
          epoca: string
          estado?: Database["public"]["Enums"]["estado_contenido"]
          libro_id: number
          participantes: string
          tipo: string
        }
        Update: {
          ensenanzas?: string[]
          epoca?: string
          estado?: Database["public"]["Enums"]["estado_contenido"]
          libro_id?: number
          participantes?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "libro_breve_libro_id_fkey"
            columns: ["libro_id"]
            isOneToOne: true
            referencedRelation: "libros"
            referencedColumns: ["id"]
          },
        ]
      }
      libros: {
        Row: {
          abreviatura: string
          capitulos: number
          es_deuterocanonico: boolean
          grupo: string
          id: number
          nombre: string
          nota_numeracion: string | null
          slug: string
          subtitulo: string | null
          testamento: string
        }
        ComputedFields: never
        Insert: {
          abreviatura: string
          capitulos: number
          es_deuterocanonico?: boolean
          grupo: string
          id: number
          nombre: string
          nota_numeracion?: string | null
          slug: string
          subtitulo?: string | null
          testamento: string
        }
        Update: {
          abreviatura?: string
          capitulos?: number
          es_deuterocanonico?: boolean
          grupo?: string
          id?: number
          nombre?: string
          nota_numeracion?: string | null
          slug?: string
          subtitulo?: string | null
          testamento?: string
        }
        Relationships: []
      }
      perfiles: {
        Row: {
          acepta_tratamiento_datos: boolean
          actualizado: string
          apellidos: string
          celular: string | null
          ciudad: string | null
          comunidad: string | null
          correo: string
          creado: string
          fecha_aceptacion: string
          id: string
          nombres: string
          parroquia: string | null
        }
        ComputedFields: never
        Insert: {
          acepta_tratamiento_datos: boolean
          actualizado?: string
          apellidos: string
          celular?: string | null
          ciudad?: string | null
          comunidad?: string | null
          correo: string
          creado?: string
          fecha_aceptacion?: string
          id: string
          nombres: string
          parroquia?: string | null
        }
        Update: {
          acepta_tratamiento_datos?: boolean
          actualizado?: string
          apellidos?: string
          celular?: string | null
          ciudad?: string | null
          comunidad?: string | null
          correo?: string
          creado?: string
          fecha_aceptacion?: string
          id?: string
          nombres?: string
          parroquia?: string | null
        }
        Relationships: []
      }
      preguntas_grupo: {
        Row: {
          estado: Database["public"]["Enums"]["estado_contenido"]
          id: number
          libro_id: number
          orden: number
          texto: string
        }
        ComputedFields: never
        Insert: {
          estado?: Database["public"]["Enums"]["estado_contenido"]
          id?: never
          libro_id: number
          orden: number
          texto: string
        }
        Update: {
          estado?: Database["public"]["Enums"]["estado_contenido"]
          id?: never
          libro_id?: number
          orden?: number
          texto?: string
        }
        Relationships: [
          {
            foreignKeyName: "preguntas_grupo_libro_id_fkey"
            columns: ["libro_id"]
            isOneToOne: false
            referencedRelation: "libros"
            referencedColumns: ["id"]
          },
        ]
      }
      progreso_lecciones: {
        Row: {
          completada_en: string
          leccion_orden: number
          libro_id: number
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          completada_en?: string
          leccion_orden: number
          libro_id: number
          usuario_id: string
        }
        Update: {
          completada_en?: string
          leccion_orden?: number
          libro_id?: number
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "progreso_lecciones_libro_id_fkey"
            columns: ["libro_id"]
            isOneToOne: false
            referencedRelation: "libros"
            referencedColumns: ["id"]
          },
        ]
      }
      progreso_quiz: {
        Row: {
          libro_id: number
          mejor_en: string
          mejor_puntaje: number
          total: number
          ultimo_en: string
          ultimo_puntaje: number
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          libro_id: number
          mejor_en?: string
          mejor_puntaje: number
          total: number
          ultimo_en?: string
          ultimo_puntaje: number
          usuario_id: string
        }
        Update: {
          libro_id?: number
          mejor_en?: string
          mejor_puntaje?: number
          total?: number
          ultimo_en?: string
          ultimo_puntaje?: number
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "progreso_quiz_libro_id_fkey"
            columns: ["libro_id"]
            isOneToOne: false
            referencedRelation: "libros"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_preguntas: {
        Row: {
          correcta: number
          enunciado: string
          estado: Database["public"]["Enums"]["estado_contenido"]
          explicacion: string
          id: number
          libro_id: number
          opciones: string[]
          orden: number
        }
        ComputedFields: never
        Insert: {
          correcta: number
          enunciado: string
          estado?: Database["public"]["Enums"]["estado_contenido"]
          explicacion: string
          id?: never
          libro_id: number
          opciones: string[]
          orden: number
        }
        Update: {
          correcta?: number
          enunciado?: string
          estado?: Database["public"]["Enums"]["estado_contenido"]
          explicacion?: string
          id?: never
          libro_id?: number
          opciones?: string[]
          orden?: number
        }
        Relationships: [
          {
            foreignKeyName: "quiz_preguntas_libro_id_fkey"
            columns: ["libro_id"]
            isOneToOne: false
            referencedRelation: "libros"
            referencedColumns: ["id"]
          },
        ]
      }
      registros_pendientes: {
        Row: {
          acepta_tratamiento_datos: boolean
          apellidos: string
          celular: string | null
          ciudad: string | null
          comunidad: string | null
          correo: string
          creado: string
          nombres: string
          parroquia: string | null
        }
        ComputedFields: never
        Insert: {
          acepta_tratamiento_datos: boolean
          apellidos: string
          celular?: string | null
          ciudad?: string | null
          comunidad?: string | null
          correo: string
          creado?: string
          nombres: string
          parroquia?: string | null
        }
        Update: {
          acepta_tratamiento_datos?: boolean
          apellidos?: string
          celular?: string | null
          ciudad?: string | null
          comunidad?: string | null
          correo?: string
          creado?: string
          nombres?: string
          parroquia?: string | null
        }
        Relationships: []
      }
      tema_conexiones: {
        Row: {
          conexion_id: number
          tema_id: number
        }
        ComputedFields: never
        Insert: {
          conexion_id: number
          tema_id: number
        }
        Update: {
          conexion_id?: number
          tema_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "tema_conexiones_conexion_id_fkey"
            columns: ["conexion_id"]
            isOneToOne: false
            referencedRelation: "conexiones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tema_conexiones_tema_id_fkey"
            columns: ["tema_id"]
            isOneToOne: false
            referencedRelation: "temas"
            referencedColumns: ["id"]
          },
        ]
      }
      temas: {
        Row: {
          estado: Database["public"]["Enums"]["estado_contenido"]
          id: number
          nombre: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          estado?: Database["public"]["Enums"]["estado_contenido"]
          id?: never
          nombre: string
          slug: string
        }
        Update: {
          estado?: Database["public"]["Enums"]["estado_contenido"]
          id?: never
          nombre?: string
          slug?: string
        }
        Relationships: []
      }
      uso_mensajes: {
        Row: {
          cantidad: number
          clave: string
          desde: string
        }
        ComputedFields: never
        Insert: {
          cantidad?: number
          clave: string
          desde?: string
        }
        Update: {
          cantidad?: number
          clave?: string
          desde?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      chequeo_rls: {
        Args: Record<PropertyKey, never>
        Returns: {
          politicas: number
          rls_activo: boolean
          tabla: string
        }[]
      }
      consumir_mensaje: {
        Args: { p_clave: string; p_limite: number }
        Returns: {
          permitido: boolean
          usados: number
        }[]
      }
      guardar_quiz: {
        Args: { p_libro_id: number; p_puntaje: number; p_total: number }
        Returns: undefined
      }
      registrar_uso: { Args: { p_tema: string }; Returns: undefined }
    }
    Enums: {
      estado_contenido: "borrador_ia" | "en_revision" | "aprobado"
      tipo_conexion:
        | "dice_lo_mismo"
        | "lo_completa"
        | "lo_cumple"
        | "lo_contrasta"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      estado_contenido: ["borrador_ia", "en_revision", "aprobado"],
      tipo_conexion: [
        "dice_lo_mismo",
        "lo_completa",
        "lo_cumple",
        "lo_contrasta",
      ],
    },
  },
} as const
