import { NextResponse } from "next/server"

const universityKnowledge = {
  departments: {
    engineering: {
      name: "Engineering",
      email: "engineering@university.edu",
      phone: "+1-555-3100",
      description: "Offers programs in Computer Science, Mechanical, Electrical, and Civil Engineering.",
    },
    business: {
      name: "Business",
      email: "business@university.edu",
      phone: "+1-555-3200",
      description: "Provides MBA, BBA, and specialized business programs.",
    },
    arts: {
      name: "Arts & Sciences",
      email: "arts@university.edu",
      phone: "+1-555-3300",
      description: "Covers humanities, social sciences, and natural sciences.",
    },
    medicine: {
      name: "Medicine",
      email: "medicine@university.edu",
      phone: "+1-555-3400",
      description: "Medical and health sciences programs.",
    },
    law: {
      name: "Law",
      email: "law@university.edu",
      phone: "+1-555-3500",
      description: "Law and legal studies programs.",
    },
  },
  fees: {
    engineering: {
      year1: 250000,
      year2: 250000,
      year3: 280000,
      year4: 280000,
      total: 1060000,
      currency: "INR",
    },
    business: {
      year1: 300000,
      year2: 300000,
      year3: 350000,
      year4: 350000,
      total: 1300000,
      currency: "INR",
    },
    arts: {
      year1: 150000,
      year2: 150000,
      year3: 180000,
      year4: 180000,
      total: 660000,
      currency: "INR",
    },
    medicine: {
      year1: 400000,
      year2: 400000,
      year3: 450000,
      year4: 450000,
      total: 1700000,
      currency: "INR",
    },
    law: {
      year1: 200000,
      year2: 200000,
      year3: 250000,
      year4: 250000,
      total: 900000,
      currency: "INR",
    },
  },
  admissions: {
    eligibility: "12th pass or equivalent with minimum 50% marks",
    process: "1. Online application, 2. Merit-based selection, 3. Document verification, 4. Counseling",
    deadline: "June 30th annually",
    documents: "10th & 12th certificates, ID proof, address proof, passport-sized photos",
  },
  policies: {
    attendance: "Minimum 75% attendance required in all courses",
    grading: "A+ (90-100), A (80-89), B+ (70-79), B (60-69), C (50-59), F (<50)",
    hostel: "On-campus hostel available for eligible students with additional fees",
    scholarships: "Merit-based and need-based scholarships available up to 50% tuition",
  },
}

export async function POST(req: Request) {
  try {
    const { message } = await req.json()

    function generateLocalResponse(userMsg: string): string {
      const m = (userMsg || "").toLowerCase().trim()

      console.log("[v0] User message received:", m)

      // Admissions queries - moved to top for priority matching
      if (
        m.includes("admission") ||
        m.includes("apply") ||
        m.includes("eligibility") ||
        m.includes("requirement") ||
        m.includes("enroll")
      ) {
        const admissionsResponse = `Admissions Information:\n\nEligibility: ${universityKnowledge.admissions.eligibility}\n\nProcess:\n${universityKnowledge.admissions.process}\n\nDeadline: ${universityKnowledge.admissions.deadline}\n\nRequired Documents:\n${universityKnowledge.admissions.documents}`
        console.log("[v0] Returning admissions response")
        return admissionsResponse
      }

      // Specific department fee queries
      for (const [deptKey, deptInfo] of Object.entries(universityKnowledge.departments)) {
        if (m.includes(deptKey) || m.includes(deptInfo.name.toLowerCase())) {
          if (m.includes("fee") || m.includes("cost")) {
            const fees = universityKnowledge.fees[deptKey as keyof typeof universityKnowledge.fees]
            return `${deptInfo.name} Department Fees:\nYear 1: ₹${fees.year1.toLocaleString()}\nYear 2: ₹${fees.year2.toLocaleString()}\nYear 3: ₹${fees.year3.toLocaleString()}\nYear 4: ₹${fees.year4.toLocaleString()}\nTotal: ₹${fees.total.toLocaleString()}\n\nContact: ${deptInfo.email} | ${deptInfo.phone}`
          }
          return `${deptInfo.name} Department:\n${deptInfo.description}\n\nContact: ${deptInfo.email} | ${deptInfo.phone}`
        }
      }

      // Fee queries - general (only if no specific department matched)
      if (m.includes("fee") || m.includes("cost") || m.includes("tuition") || m.includes("price")) {
        let response = "Here are the fee structures for different departments:\n\n"
        for (const [dept, fees] of Object.entries(universityKnowledge.fees)) {
          response += `${dept.charAt(0).toUpperCase() + dept.slice(1)}:\n`
          response += `  Year 1: ₹${fees.year1.toLocaleString()}\n`
          response += `  Year 2: ₹${fees.year2.toLocaleString()}\n`
          response += `  Year 3: ₹${fees.year3.toLocaleString()}\n`
          response += `  Year 4: ₹${fees.year4.toLocaleString()}\n`
          response += `  Total (4 years): ₹${fees.total.toLocaleString()}\n\n`
        }
        return response
      }

      // Department queries
      if (m.includes("department") || m.includes("program") || m.includes("course")) {
        let response = "Our university offers the following departments:\n\n"
        for (const [key, dept] of Object.entries(universityKnowledge.departments)) {
          response += `${dept.name}:\n${dept.description}\nContact: ${dept.email} | ${dept.phone}\n\n`
        }
        return response
      }

      // Policy queries
      if (m.includes("policy") || m.includes("attendance") || m.includes("grade") || m.includes("scholarship")) {
        return `University Policies:\n\nAttendance: ${universityKnowledge.policies.attendance}\n\nGrading: ${universityKnowledge.policies.grading}\n\nHostel: ${universityKnowledge.policies.hostel}\n\nScholarships: ${universityKnowledge.policies.scholarships}`
      }

      // Contact queries
      if (m.includes("dean")) {
        return "Dean's Office: dean@university.edu | +1-555-1000"
      }
      if (m.includes("well") || m.includes("wellbeing")) {
        return "Student Well-Being Center: wellbeing@university.edu | +1-555-2000 (Mon–Fri 9am–5pm)"
      }
      if (m.includes("hostel") || m.includes("housing")) {
        return "Hostel Management: hostel@university.edu | +1-555-4000"
      }
      if (m.includes("admin")) {
        return "Administration Office: admin@university.edu | +1-555-5000"
      }
      if (m.includes("emergency") || m.includes("security")) {
        return "Campus Security (24/7): +1-555-9999"
      }

      // Default helpful response
      return "I can help you with information about departments, fees (year-wise), admissions, policies, scholarships, and more. What would you like to know about the university?"
    }

    const response = generateLocalResponse(String(message || ""))
    return NextResponse.json({ text: response })
  } catch (e) {
    return NextResponse.json({
      text: "I'm here to help. Ask about departments, fees, admissions, policies, or any university-related questions.",
    })
  }
}
