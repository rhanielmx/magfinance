interface HeaderProps {
  title: string
}

export function Header({ title }: HeaderProps) {
  const hoje = new Date()
  const meses = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
  ]
  const mesAno = `${meses[hoje.getMonth()]} ${hoje.getFullYear()}`

  return (
    <header className="h-16 flex items-center justify-between px-8 bg-background">
      <h2 className="font-serif text-2xl text-foreground">{title}</h2>
      <span className="text-sm text-muted-foreground font-sans">{mesAno}</span>
    </header>
  )
}
