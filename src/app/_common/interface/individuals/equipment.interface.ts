export interface equipmentSectionOneInterface {
    id: number
    equipment_Id: number
    equipment_Name: string
    specifications: string
    brands_available: string
    brands_Desired: string
    quantity: number
    estimated_unit_price: number
    currency_Id: number
    currency_conversion_rate: number
    tax: number
    total_cost: number
    actC_Id: number
    proposal_Id: number
    isEditable: boolean
  }

  export interface equipmentSectionTwoInterface {
    id: number
    equipment_Id: number
    equipment_Name: string
    quantity: number
    procurement_center: string
    procurement_type: string
    procurement_justification: string
    actC_Id: number
    proposal_Id: number
    isEditable: boolean
  }

  export interface equipmentSectionThreeInterface {
    id: number
    equipment_Id: number
    equipment_Name: string
    quantity: number
    estimated_unit_price: number
    estimation_area_id: number
    supporting_document: string
    tendering_method_id: number
    actC_Id: number
    proposal_Id: number
    isEditable: boolean
  }