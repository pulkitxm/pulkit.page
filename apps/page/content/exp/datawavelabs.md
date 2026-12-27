---
title: DatawaveLabs
priorityImage: /assets/content/exp/datawavelabs/datawaveDashboard.webp
description: Full Stack Engineer internship at Datawave Labs, developing scalable cloud-driven data
  intelligence platform with authentication systems, cloud integrations (AWS, Azure, GCP),
  infrastructure automation, and real-time notifications.
role: Full Stack Engineer
date: 2024-04-01
period: Apr 2024 – Sep 2024
endDate: 2024-09-30
icon: /assets/exp/datawavelabs.webp
darkIcon: /assets/exp/datawavelabs-dark.webp
links:
  - https://www.datawavelabs.io
  - https://www.linkedin.com/company/datawave-labs
---

My internship at Datawave Labs provided a hands-on experience as a Full Stack Engineer, immersing me in the development of a scalable, cloud-driven data intelligence platform.

![DatawaveLabs Dashboard](/assets/content/exp/datawavelabs/datawaveDashboard.webp)

## Accounts, clouds and clusters

I built the authentication from the ground up: email and password login with hashed passwords and email verification, Google sign in over OAuth 2.0, and JWT sessions. Middleware for role-based access decided who could reach which part of the platform.

Once signed in, users could connect their own AWS, Azure and GCP accounts. I built the forms that collect and validate the credentials, such as AWS access keys, Azure tenant IDs and GCP JSON files, and the connectors for AWS S3, Azure Storage and GCP Storage that let them work with all three in one place.

I automated how clusters are created. An API deployed the Docker containers, so nobody had to do it by hand, and server-sent events showed the user what was happening while a cluster was starting or being deleted. Next to that I built a notification system on Redis Pub/Sub, with APIs to read and delete each notification.

## The rest of the stack

The frontend was React and Tailwind CSS, with Recoil for state. The backend was FastAPI, where I also moved the database code from psycopg2 to the SQLAlchemy ORM, which made the schema easier to manage. Docker kept the backend services consistent between environments, Kubernetes handled availability and load balancing, and CI/CD pipelines built and deployed each release.

:::embed tech-badges
{"technologies":["ReactJS","Tailwind CSS","Recoil","react-cookie","FastAPI","Redis Pub/Sub","psycopg2","SQLAlchemy ORM","Docker","Kubernetes","Terraform","AWS SDK (boto3)","Azure SDK","GCP SDK","Postman","Event Source Polyfill"]}
:::

This internship was a comprehensive learning experience, blending practical development with exposure to modern technologies. It equipped me with a solid understanding of cloud integrations, real-time systems, and scalable application development, laying a strong foundation for future professional endeavors.

## Documents

:::embed document-tabs
{"documents":[{"title":"Offer Letter","documentUrl":"/assets/content/exp/datawavelabs/offer-letter.pdf"},{"title":"Relieving Letter","documentUrl":"/assets/content/exp/datawavelabs/relieving-letter.pdf"},{"title":"Practical Report","documentUrl":"/assets/content/exp/datawavelabs/practical-training-report.pdf"}]}
:::
