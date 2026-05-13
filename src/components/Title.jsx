import React from 'react'

const Title = ({children}) => {
  return (
      <h2 className='lg:text-5xl md:text-3xl text-xl font-bold bg-amber-950 p-5 text-center'>{ children}</h2>
  )
}

export default Title