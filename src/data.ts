import { ClassItem, Post, ClassworkTopic, Person, UserProfile } from './types';

export const CURRENT_USER: UserProfile = {
  name: "Forcapstone Jenkins",
  email: "forcapstone2k26@gmail.com",
  avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBS4E40hwCuhOLqI0XZecJlFyvOEZLjyU6aNztMer-H01LNA05x1PkOIK7RfC2rntC7u-amg8BHdwAJARWZa7MI1lv861VJMcTtPRrSLtLdvFFGVr3WgWqdT6FoZShPjrTbqqGfovGlZKkFNmlKUPORmyeEKQVcgpROheMEHy_0rrWMwVd2i9_h52uay9SLE3pvYSkqrOmVFMoKIv2e1G1eO_bfn8ck1gTLc16plIo7vwXSQJ2Tbx5qOiGyTW-TR3RWyoUKxo1IcQY"
};

export const INITIAL_CLASSES: ClassItem[] = [
  {
    id: "english-101",
    name: "English 101",
    section: "Section A • Fall 2024",
    teacher: "Sarah Jenkins",
    teacherAvatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuD5mryW_BEOihyPOJ6HSAJVo_pYBTLZ-3DhP5qUHRPfCp5PR7rjZu874ZtCbQ_IeYbecJDjP4T5dJkQ0Hx5KknItuOtXLZDWUKfagMq0mWrgJOvoTxGduMFzQJ664aDD9nuicbPp7XPQLc5udWczHOpqFpf-Oggii2G8iTmsS9q5IA1WdwZkJxhMnCMdS0Tj2VkBbOUKmprb3VgALV-VBZiLtsDyu4wUqy6iRKlHSv7og1wW-Z66OUbfyr7npDJFeng6lGs8yGR-hk",
    themeColor: "blue",
    iconName: "BookOpen",
    latestTask: "Essay: The Great Gatsby Due Friday",
    studentsCount: 24
  },
  {
    id: "math-202",
    name: "Math 202",
    section: "Calculus II • Spring",
    teacher: "Dr. Alan Turing",
    teacherAvatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuBoTGRcIvUC1VjPlsDkmtE2X7ndtzPoHtJov4LNnUvEzQFj5Ak3a8r0AZrMJqhL8n4EjBhNBLs9mK8p4foaFpTUyRjbSt5F_uEJgeRHL27sEOY4kNPGs1PE490Lh4vXKuV7n_44Wl_8b2BCOgUd7Kzx7vyOvynOw1ac-t8aOVyvqUm0MN5TGUZO8bz1ZJuDBj1IMnpYWcTU3IFExJiAocXu804TWyn6BHyW_lFhf0VdUAbWhPAcOFU5LOCVPOXhV8JIpo5asXgQhno",
    themeColor: "green",
    iconName: "Calculator",
    latestTask: "Midterm Exam Next Tuesday",
    studentsCount: 18
  },
  {
    id: "history-305",
    name: "History 305",
    section: "World War II • Period 4",
    teacher: "Marcus Aurelius",
    teacherAvatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuATbFHzMOTUY3JSXf1SleSy-Am5cJuckXZugYIsY95h_ertIIatnNS4VdcEPU95rgV-7Zz24vJM9AtUXT7CyRc985fSLZArZtYQ8zlL_Tf5MPNJkyJa0VX_QnkwkpAi8sJHofjgZGxvq9Tr7CaV3tsYIjL79PCqbr04enVHX2I5WgvE_-TpGFIryMFTp3oHTtv2ICxQstg-kj8VkjnnPVun0pz6xycs74YzNidKP4v3AG0iksJHdPTVjL09aiTSm99v_m4Vcduttag",
    themeColor: "orange",
    iconName: "Globe",
    latestTask: "Presentation: Axis & Allies",
    studentsCount: 20
  },
  {
    id: "physics-101",
    name: "Physics 101",
    section: "Mechanics • Fall Term",
    teacher: "Marie Curie",
    teacherAvatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuC3KB-E_eGf92Ad43DvUJt-m9lSP5qUPa8UXEw7_6-v30U-6nUPo-Ew-vFiq2iqcCCSW3STpSGCE76nOFVgpWWKpd0H1ESak-ccmJGii0-lPRatSfUgwBrLOEJiBlhBzbg17wg9BUqS0-o5yp3MhpovZoFdpeE23XLt3NMJ07P8MMp_-f00dcNp8xH0pnm6BNdosFVkJx9H_m1mqeL6uhwYDz84IgOBb_Rf8ibV6FWm5KLMgdxZ9cIOMNXH0SIaFZYit7dBgkEs3yE",
    themeColor: "purple",
    iconName: "FlaskConical",
    latestTask: "Lab Report: Kinematics",
    studentsCount: 22
  },
  {
    id: "art-history",
    name: "Art History",
    section: "Renaissance • Unit 2",
    teacher: "Leonardo V.",
    teacherAvatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuA9rCVtK-dvXvyHqhbb0FpsUW5SBdNBNLcp_80LR4-YHDvYkmGxXPpeJ03r9Swz-HozUSS679JUrRxPcSN7NJByZMPBbcfKd3OriUC7QVdmcFak4blMpO1BkerhudZpUOSV68fkW0UK-ZqJwiDqxQKgzK3c4Y2UIXK7pCbyBqa3hxod8X5ZqVyF8ZzxD8STCsm0jX6Y3Jj2uwE2HwX1EfwyRTWb3pIhGf7oT7PvfnNI1qxcH-0I4l7_IYVZiSoEcFvrxhYScXHab5k",
    themeColor: "teal",
    iconName: "Palette",
    latestTask: "Sketchbook Check: Tomorrow",
    studentsCount: 24
  }
];

export const INITIAL_STREAM_POSTS: Record<string, Post[]> = {
  "english-101": [
    {
      id: "post-1",
      type: "announcement",
      author: {
        name: "Professor Sarah Mitchell",
        avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuD5mryW_BEOihyPOJ6HSAJVo_pYBTLZ-3DhP5qUHRPfCp5PR7rjZu874ZtCbQ_IeYbecJDjP4T5dJkQ0Hx5KknItuOtXLZDWUKfagMq0mWrgJOvoTxGduMFzQJ664aDD9nuicbPp7XPQLc5udWczHOpqFpf-Oggii2G8iTmsS9q5IA1WdwZkJxhMnCMdS0Tj2VkBbOUKmprb3VgALV-VBZiLtsDyu4wUqy6iRKlHSv7og1wW-Z66OUbfyr7npDJFeng6lGs8yGR-hk",
        role: "teacher"
      },
      time: "Aug 24, 2024",
      content: "Please submit your initial drafts for the first three modules by Friday evening. Focus on narrative arc and character development as discussed in today's lecture.",
      title: "Professor Sarah Mitchell posted a new assignment: Creative Writing Portfolio",
      attachments: [
        {
          name: "Portfolio_Requirements_V2.pdf",
          type: "pdf",
          size: "PDF Document"
        }
      ],
      comments: [
        {
          id: "c-1",
          author: {
            name: "James Doe",
            initials: "JD"
          },
          time: "10:45 AM",
          content: "Can we use digital illustrations for the portfolio cover?"
        }
      ]
    },
    {
      id: "post-2",
      type: "announcement",
      author: {
        name: "Professor Sarah Mitchell",
        avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuD5mryW_BEOihyPOJ6HSAJVo_pYBTLZ-3DhP5qUHRPfCp5PR7rjZu874ZtCbQ_IeYbecJDjP4T5dJkQ0Hx5KknItuOtXLZDWUKfagMq0mWrgJOvoTxGduMFzQJ664aDD9nuicbPp7XPQLc5udWczHOpqFpf-Oggii2G8iTmsS9q5IA1WdwZkJxhMnCMdS0Tj2VkBbOUKmprb3VgALV-VBZiLtsDyu4wUqy6iRKlHSv7og1wW-Z66OUbfyr7npDJFeng6lGs8yGR-hk",
        role: "teacher"
      },
      time: "Aug 22, 2024",
      content: "Welcome back everyone! It was great meeting you all in the introductory session yesterday. For those who missed it, I've attached the syllabus for your review. Looking forward to a productive semester of literary exploration.",
      attachments: [
        {
          name: "Syllabus_Fall_2024.pdf",
          type: "pdf",
          size: "PDF Document"
        },
        {
          name: "Course Website",
          type: "link",
          size: "External Link"
        }
      ],
      comments: []
    }
  ]
};

export const INITIAL_CLASSWORK: Record<string, ClassworkTopic[]> = {
  "english-101": [
    {
      id: "week-1",
      title: "Week 1: Introduction",
      items: [
        {
          id: "cw-1",
          topicId: "week-1",
          type: "assignment",
          title: "Personal Introductory Essay",
          date: "Sep 5",
          dueDate: "Sep 12, 11:59 PM",
          status: "published"
        },
        {
          id: "cw-2",
          topicId: "week-1",
          type: "material",
          title: "Course Syllabus & Policies",
          date: "Sep 4",
          status: "published"
        }
      ]
    },
    {
      id: "assignments",
      title: "Assignments",
      items: [
        {
          id: "cw-3",
          topicId: "assignments",
          type: "assignment",
          title: "Literary Analysis: The Great Gatsby",
          date: "Sep 8",
          dueDate: "Sep 25, 11:59 PM",
          status: "published"
        },
        {
          id: "cw-4",
          topicId: "assignments",
          type: "draft",
          title: "Weekly Vocabulary Quiz #1 (Draft)",
          date: "No due date",
          status: "draft"
        }
      ]
    },
    {
      id: "resources",
      title: "Resources",
      items: [
        {
          id: "cw-5",
          topicId: "resources",
          type: "material",
          title: "MLA Citation Guide",
          date: "PDF Document • 4.2 MB",
          contentType: "PDF Document",
          size: "4.2 MB",
          status: "published"
        },
        {
          id: "cw-6",
          topicId: "resources",
          type: "material",
          title: "Grammar Handbook",
          date: "Online Resource",
          contentType: "Online Resource",
          status: "published"
        }
      ]
    }
  ]
};

export const INITIAL_PEOPLE: Record<string, Person[]> = {
  "english-101": [
    {
      id: "p-1",
      name: "Dr. Sarah Jenkins",
      avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuD5mryW_BEOihyPOJ6HSAJVo_pYBTLZ-3DhP5qUHRPfCp5PR7rjZu874ZtCbQ_IeYbecJDjP4T5dJkQ0Hx5KknItuOtXLZDWUKfagMq0mWrgJOvoTxGduMFzQJ664aDD9nuicbPp7XPQLc5udWczHOpqFpf-Oggii2G8iTmsS9q5IA1WdwZkJxhMnCMdS0Tj2VkBbOUKmprb3VgALV-VBZiLtsDyu4wUqy6iRKlHSv7og1wW-Z66OUbfyr7npDJFeng6lGs8yGR-hk",
      role: "teacher",
      email: "sarah.jenkins@classroom.edu"
    },
    {
      id: "p-2",
      name: "Alex Rivera",
      avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDdrb78vdkXuB_o2IYy8s9RHkvfMQw7WkCpmLS_s3uBCayWS5fPV1P_9R__wOu3v6Dfd_mmqvaesOII0Od4kYXhKuOXt9d8yA43TCtgiwFemeYY8XqTwrik0dYxcg7vmzRdzKShwk66HAy5edTMXomm7BFIJjifzzLSG83QTZ4QDPYgpuKvPoS4g4xhuSoyU79xe4tg-ZaIxKRRdbttSLsRDcxB_kYwWa7XaeOqt54tAqs_7JD-OIeemkcAON5jESy4dlTv39-qO8Q",
      role: "student",
      email: "alex.rivera@classroom.edu"
    },
    {
      id: "p-3",
      name: "Chloe Thompson",
      avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuARj1gc4-q8MOQzcfX0aPV8VElAhxWSIr735FUw2lT5s9VR5UKS_WjTcMVXvgrVlMX4MXMrPDde_7VbufDaUPXGYGi_tCBbHRmxTYeegQIZ9GfHZbMr0PaT921kff4WF06hwlWNKoz6cAJy0yHQwPqhkRN65Rvq7BEUdX0Efa5lAP_nTrhuKD92FgjObppkwFB81vku8ZRJxxjQzNS2OgVUBgYC8T7-Kw9odFaJehhBOuSMeq0LDytyfsmUZmrnfo52E23SLA1pMXk",
      role: "student",
      email: "chloe.t@classroom.edu"
    },
    {
      id: "p-4",
      name: "David Chen",
      avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuA_QPWSlq-4qW5cY5qVEA8jYlHjNiZbyT2zBZ-TucynTd1gcU-Jm0JwRyYoyEiRRa1AhYLdpjXCRkscAeA7KThfUtMpKjVu_rs0-SNzp6kZxLkVXRbySOa_d5uaaXQPtm4EpGmT1C12kCWeZdebc0SykM0Z3wsgwsvvKXbRp5BGjoSlHA03LmXe1TvXRU0bcM_mZiSVJ5cv_VmeeXPVf5BU0WNlnhi3McMlGL-aEGuyaOy2CudgrIcuPQWtNACv4yszaebz09sLSQs",
      role: "student",
      email: "david.chen@classroom.edu"
    },
    {
      id: "p-5",
      name: "Emily Watson",
      avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBwjjRJrjtutlKokez5HKejuUaEso7gjlrd46Qx3LaG2pZqsQZlSd6LOfhIX7WGYfhALH4p6kIao-xYkq8i-hqkV54A7YMHS5adPxGAoZ15aTLbG0NTzaYyqZcqbqIsz1-A3TjLOdGwuojnFZbNI1MOusU-zJZr-AxJKzjD4ODUiqfXAcc0CpBFayqMT7r-17byaHAq40wbS7YPWf8ujnsPIZBom157dbsxpDmFXBjeC2UF-XV2Yt5itT8a6JKDlcL8204OMyM5ElA",
      role: "student",
      email: "emily.w@classroom.edu"
    },
    {
      id: "p-6",
      name: "Marcus Holloway",
      avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAC7qsahVP-SLz4r_4huIvwGU1vsvBdwKhbmjApVrvKVQqgDRFRJ_orbe4daMMM7F4T5V0wuzRZNOXC40Uf9fhIqd8nX3bEgtbEI5HgIvJdgWmie_MlUDcYBO5-_UkzdBc51gpKPPO0Vf609WOWjL0dbicl5YXOmQEgloV_7m55uj1e5o4fzZfZpAvabTbVUP4EiDQpiwl2ad6yOoPbCVv-ChEP9_8cJHjAhdVj8V1B0mBS1VtXUk4vVmIbOCWrLcCITpYiWFfHJBc",
      role: "student",
      email: "marcus.h@classroom.edu"
    }
  ]
};
